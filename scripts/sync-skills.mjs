#!/usr/bin/env node
/**
 * Copy the official seodraft skills into skills/, byte for byte, from the
 * package https://seodraft.app/skills serves.
 *
 *   node scripts/sync-skills.mjs           download, verify, replace, record
 *   node scripts/sync-skills.mjs --check   download, verify, compare; writes nothing
 *
 * The whole package is fetched into memory and verified before anything is
 * written: every file against its ETag (the SHA-256 of its content), every
 * skill against its listed hash, the package against its hash. The hashes
 * follow seodraft's package format: a skill's hash is the SHA-256 of its
 * `<path> <sha256>\n` lines sorted and concatenated; the package hash is the
 * same over every file as `<skill>/<path>`.
 *
 * Only `seodraft-*` directories are replaced. In skills/seodraft/ (the entry
 * skill of this plugin) only the line that names the bundled version and
 * hash is rewritten, since that is where the bot reads it. The version,
 * hashes and file list are recorded in skills.lock.json, which
 * scripts/validate.mjs checks offline.
 *
 * No dependencies. Node 18 or later (global fetch).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ORIGIN = "https://seodraft.app";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = path.join(root, "skills");
const lockPath = path.join(root, "skills.lock.json");
const entryPath = path.join(skillsDir, "seodraft", "SKILL.md");
const BUNDLED_LINE = /^Official skills bundled with this plugin: version `[^`]*`, hash `[^`]*`\.$/m;
const SKILL_NAME = /^seodraft-[a-z0-9][a-z0-9-]*$/;

class SyncError extends Error {}

const sha256 = (content) => createHash("sha256").update(content).digest("hex");
const hashOfLines = (lines) => sha256([...lines].sort().join(""));

function checkRelativePath(skill, rel) {
  const unsafe =
    typeof rel !== "string" ||
    rel === "" ||
    rel.includes("\\") ||
    rel.includes("\0") ||
    rel.startsWith("/") ||
    /^[A-Za-z]:/.test(rel) ||
    rel.split("/").some((segment) => segment === "" || segment === "." || segment === "..");
  if (unsafe) throw new SyncError(`unsafe path ${JSON.stringify(rel)} in skill ${skill}`);
}

async function get(url, accept) {
  let response;
  try {
    response = await fetch(url, accept ? { headers: { accept } } : undefined);
  } catch (error) {
    throw new SyncError(`could not reach ${url}: ${error?.cause?.code ?? error.message}`);
  }
  if (!response.ok) throw new SyncError(`GET ${url} answered HTTP ${response.status}`);
  return response;
}

async function fetchFile(skill, rel) {
  const url = `${ORIGIN}/skills/${encodeURIComponent(skill)}/${rel.split("/").map(encodeURIComponent).join("/")}`;
  const response = await get(url);
  const content = Buffer.from(await response.arrayBuffer());
  const etag = response.headers.get("etag")?.replace(/^W\//, "").replace(/^"(.*)"$/, "$1");
  const hash = sha256(content);
  if (!etag || hash !== etag) throw new SyncError(`hash mismatch for ${skill}/${rel}: its content does not match its ETag`);
  return { path: rel, content, hash };
}

async function downloadPackage() {
  const response = await get(`${ORIGIN}/skills`, "application/json");
  let listing;
  try {
    listing = JSON.parse(await response.text());
  } catch {
    throw new SyncError("GET /skills did not return JSON");
  }
  if (!listing || typeof listing.version !== "string" || typeof listing.hash !== "string" || !Array.isArray(listing.skills)) {
    throw new SyncError("GET /skills did not return a skills package");
  }
  const seen = new Set();
  for (const skill of listing.skills) {
    if (typeof skill?.name !== "string" || !SKILL_NAME.test(skill.name) || seen.has(skill.name)) {
      throw new SyncError(`unsafe or repeated skill name ${JSON.stringify(skill?.name)}`);
    }
    seen.add(skill.name);
    if (!Array.isArray(skill.files) || typeof skill.hash !== "string") throw new SyncError(`skill ${skill.name} has no file list or hash`);
    for (const rel of skill.files) checkRelativePath(skill.name, rel);
    if (new Set(skill.files).size !== skill.files.length) throw new SyncError(`skill ${skill.name} lists a file twice`);
  }
  const skills = await Promise.all(
    listing.skills.map(async (skill) => {
      const files = await Promise.all(skill.files.map((rel) => fetchFile(skill.name, rel)));
      if (hashOfLines(files.map((f) => `${f.path} ${f.hash}\n`)) !== skill.hash) {
        throw new SyncError(`hash mismatch for skill ${skill.name}: its files do not match its listed hash`);
      }
      return { name: skill.name, hash: skill.hash, files };
    }),
  );
  skills.sort((a, b) => (a.name < b.name ? -1 : 1));
  if (hashOfLines(skills.flatMap((s) => s.files.map((f) => `${s.name}/${f.path} ${f.hash}\n`))) !== listing.hash) {
    throw new SyncError("hash mismatch for the package: its files do not match its listed hash");
  }
  return { version: listing.version, hash: listing.hash, skills };
}

/** The entry skill with its bundled line naming this package. */
function entryWith(pkg) {
  const text = fs.readFileSync(entryPath, "utf8");
  if (!BUNDLED_LINE.test(text)) throw new SyncError("skills/seodraft/SKILL.md has no \"Official skills bundled with this plugin\" line");
  return text.replace(BUNDLED_LINE, `Official skills bundled with this plugin: version \`${pkg.version}\`, hash \`${pkg.hash}\`.`);
}

function lockOf(pkg) {
  return {
    source: `${ORIGIN}/skills`,
    version: pkg.version,
    hash: pkg.hash,
    skills: pkg.skills.map((s) => ({
      name: s.name,
      hash: s.hash,
      files: Object.fromEntries([...s.files].sort((a, b) => (a.path < b.path ? -1 : 1)).map((f) => [f.path, f.hash])),
    })),
  };
}

/** Every file under dir, as forward-slash paths relative to dir. */
function listFiles(dir, prefix = "") {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), rel) : [rel];
  });
}

const officialDirs = () =>
  fs.existsSync(skillsDir) ? fs.readdirSync(skillsDir).filter((name) => name.startsWith("seodraft-")) : [];

/** What differs between the verified package and the copies on disk. */
function differences(pkg) {
  const out = [];
  const wanted = new Set(pkg.skills.map((s) => s.name));
  for (const name of officialDirs()) if (!wanted.has(name)) out.push(`skills/${name}/ is not in the package`);
  for (const skill of pkg.skills) {
    const dir = path.join(skillsDir, skill.name);
    const listed = new Set(skill.files.map((f) => f.path));
    for (const rel of listFiles(dir)) if (!listed.has(rel)) out.push(`skills/${skill.name}/${rel} is not in the package`);
    for (const file of skill.files) {
      const abs = path.join(dir, ...file.path.split("/"));
      if (!fs.existsSync(abs)) out.push(`skills/${skill.name}/${file.path} is missing`);
      else if (!fs.readFileSync(abs).equals(file.content)) out.push(`skills/${skill.name}/${file.path} differs`);
    }
  }
  const lockText = `${JSON.stringify(lockOf(pkg), null, 2)}\n`;
  if (!fs.existsSync(lockPath) || fs.readFileSync(lockPath, "utf8") !== lockText) out.push("skills.lock.json is not current");
  if (entryWith(pkg) !== fs.readFileSync(entryPath, "utf8")) out.push("skills/seodraft/SKILL.md names another version or hash");
  return out;
}

function write(pkg) {
  const entry = entryWith(pkg);
  for (const name of officialDirs()) fs.rmSync(path.join(skillsDir, name), { recursive: true, force: true });
  for (const skill of pkg.skills) {
    for (const file of skill.files) {
      const abs = path.join(skillsDir, skill.name, ...file.path.split("/"));
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, file.content);
    }
  }
  fs.writeFileSync(lockPath, `${JSON.stringify(lockOf(pkg), null, 2)}\n`);
  fs.writeFileSync(entryPath, entry);
}

const args = process.argv.slice(2);
const unknown = args.filter((a) => a !== "--check");
if (unknown.length) {
  process.stderr.write(`sync-skills: unknown argument ${JSON.stringify(unknown[0])}; usage: sync-skills.mjs [--check]\n`);
  process.exit(2);
}
const check = args.includes("--check");

try {
  const pkg = await downloadPackage();
  if (check) {
    const diff = differences(pkg);
    if (diff.length) {
      process.stderr.write(`skills are behind ${ORIGIN}/skills ${pkg.version} (${pkg.hash}):\n${diff.map((d) => `  - ${d}`).join("\n")}\nRun: node scripts/sync-skills.mjs\n`);
      process.exitCode = 1;
    } else {
      process.stdout.write(`skills match ${ORIGIN}/skills ${pkg.version} (${pkg.hash})\n`);
    }
  } else {
    write(pkg);
    process.stdout.write(`synced ${pkg.skills.length} skills ${pkg.version} (${pkg.hash}) into skills/\n`);
  }
} catch (error) {
  if (!(error instanceof SyncError)) throw error;
  process.stderr.write(`sync-skills: ${error.message}; nothing was written\n`);
  process.exitCode = 1;
}
