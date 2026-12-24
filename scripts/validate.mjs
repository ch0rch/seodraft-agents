#!/usr/bin/env node
/**
 * Offline checks for the seodraft plugin. No dependencies, no network.
 *
 *   node scripts/validate.mjs [plugin-dir]
 *
 * - the manifest: name, version, required fields, every path relative, inside
 *   the plugin and present
 * - mcp.json (and .mcp.json, identical when present): the seodraft server
 * - the logo: a square PNG with no transparency
 * - every skill: SKILL.md with frontmatter, name equal to its directory
 * - links between skill files (and in the READMEs and grok-bot/): relative
 *   targets and their #anchors exist, skill links stay inside skills/, and
 *   every `seodraft-*` skill named in backticks is bundled
 * - the official copies match skills.lock.json, file by file, skill by skill
 *   and as a package, and the entry skill names the same version and hash
 * - the files this repo writes name no data provider, no prices and no
 *   skill or tool counts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const errors = [];
const fail = (msg) => errors.push(msg);
const abs = (rel) => path.join(root, ...rel.split("/"));
const exists = (rel) => fs.existsSync(abs(rel));
const sha256 = (content) => createHash("sha256").update(content).digest("hex");
const hashOfLines = (lines) => sha256([...lines].sort().join(""));

const MCP_URL = "https://seodraft.app/mcp";
const PLUGIN_NAME = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const BUNDLED_LINE = /^Official skills bundled with this plugin: version `([^`]*)`, hash `([^`]*)`\.$/m;
/** Served by get_workspace_skill per workspace, never part of the package. */
const NOT_BUNDLED = new Set(["seodraft-workspace"]);

function readJson(rel) {
  if (!exists(rel)) {
    fail(`${rel} is missing`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(abs(rel), "utf8"));
  } catch (error) {
    fail(`${rel}: ${error.message}`);
    return null;
  }
}

/** Forward-slash paths of every file under rel, relative to the plugin root. */
function walk(rel) {
  if (!exists(rel)) return [];
  return fs.readdirSync(abs(rel), { withFileTypes: true }).flatMap((entry) => {
    const child = `${rel}/${entry.name}`;
    return entry.isDirectory() ? walk(child) : [child];
  });
}

/** A path from a manifest: relative, inside the plugin, present. */
function checkPath(where, value) {
  if (typeof value !== "string" || value === "") return fail(`${where}: must be a non-empty path`);
  const clean = value.replace(/^\.\//, "").replace(/\/$/, "");
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith("/") || value.includes("\\")) return fail(`${where}: ${value} must be a relative path`);
  if (clean.split("/").includes("..")) return fail(`${where}: ${value} leaves the plugin`);
  if (!exists(clean)) fail(`${where}: ${value} does not exist`);
}

// Manifest
const manifest = readJson(".cursor-plugin/plugin.json");
if (manifest) {
  const m = manifest;
  if (!PLUGIN_NAME.test(m.name ?? "")) fail(`plugin.json: name must be lowercase kebab-case, got ${JSON.stringify(m.name)}`);
  if (!SEMVER.test(m.version ?? "")) fail(`plugin.json: version must be semver, got ${JSON.stringify(m.version)}`);
  for (const key of ["description", "license", "homepage", "repository"]) if (!m[key]) fail(`plugin.json: ${key} is required`);
  if (!m.author?.name) fail("plugin.json: author.name is required");
  if (m.logo !== undefined) checkPath("plugin.json logo", m.logo);
  for (const key of ["skills", "rules", "agents", "commands", "hooks", "mcpServers"]) {
    const value = m[key];
    if (value === undefined || (typeof value === "object" && !Array.isArray(value))) continue;
    for (const item of [value].flat()) {
      if (typeof item === "string") checkPath(`plugin.json ${key}`, item);
    }
  }
}

// MCP
const mcp = readJson("mcp.json");
if (mcp) {
  const server = mcp.mcpServers?.seodraft;
  if (!server) fail("mcp.json: mcpServers.seodraft is missing");
  else {
    if (server.url !== MCP_URL) fail(`mcp.json: seodraft url must be ${MCP_URL}`);
    if (server.type !== undefined && server.type !== "http") fail(`mcp.json: seodraft type must be "http"`);
    if (server.headers) fail("mcp.json: the server signs in with OAuth; ship no headers");
  }
  if (Object.keys(mcp.mcpServers ?? {}).length !== 1) fail("mcp.json: declare the seodraft server only");
}
if (exists(".mcp.json") && exists("mcp.json") && !fs.readFileSync(abs(".mcp.json")).equals(fs.readFileSync(abs("mcp.json")))) {
  fail(".mcp.json must be identical to mcp.json");
}

// Logo: square PNG, no alpha channel and no transparent palette entry.
if (typeof manifest?.logo === "string" && exists(manifest.logo.replace(/^\.\//, ""))) {
  const rel = manifest.logo.replace(/^\.\//, "");
  const png = fs.readFileSync(abs(rel));
  if (!png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) fail(`${rel}: not a PNG`);
  else {
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    const colorType = png[25];
    if (width !== height) fail(`${rel}: must be square, is ${width}x${height}`);
    if (width < 256) fail(`${rel}: must be at least 256 px wide, is ${width}`);
    if (colorType === 4 || colorType === 6) fail(`${rel}: has an alpha channel; the logo needs a solid background`);
    for (let at = 8; at + 8 <= png.length; ) {
      const length = png.readUInt32BE(at);
      const type = png.toString("latin1", at + 4, at + 8);
      if (type === "tRNS") fail(`${rel}: has transparency (tRNS); the logo needs a solid background`);
      if (type === "IEND") break;
      at += 12 + length;
    }
  }
}

// Skills
function frontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return null;
  const fields = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^[>|][+-]?$/.test(value)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === "")) block.push(lines[++i].trim());
      value = block.join(value.startsWith(">") ? " " : "\n").trim();
    } else if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    fields[kv[1]] = value;
  }
  return fields;
}

const skillDirs = exists("skills") ? fs.readdirSync(abs("skills"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
if (!skillDirs.includes("seodraft")) fail("skills/seodraft/ (the entry skill) is missing");
for (const dir of skillDirs) {
  const rel = `skills/${dir}/SKILL.md`;
  if (!exists(rel)) {
    fail(`skills/${dir}/ has no SKILL.md`);
    continue;
  }
  const fm = frontmatter(fs.readFileSync(abs(rel), "utf8"));
  if (!fm) {
    fail(`${rel}: missing YAML frontmatter`);
    continue;
  }
  if (fm.name !== dir) fail(`${rel}: name ${JSON.stringify(fm.name)} must equal its directory ${JSON.stringify(dir)}`);
  if (!SKILL_NAME.test(dir) || dir.length > 64) fail(`${rel}: ${dir} must be lowercase kebab-case, 64 characters at most`);
  if (!fm.description) fail(`${rel}: description is required`);
  else if (fm.description.length > 1024) fail(`${rel}: description is longer than 1024 characters`);
}

// Links between skill files
const slug = (heading) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

const anchorCache = new Map();
function anchors(rel) {
  if (!anchorCache.has(rel)) {
    const seen = new Map();
    const set = new Set();
    let fence = false;
    for (const line of fs.readFileSync(abs(rel), "utf8").split(/\r?\n/)) {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      const heading = !fence && line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
      if (!heading) continue;
      const base = slug(heading[1]);
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      set.add(n ? `${base}-${n}` : base);
    }
    anchorCache.set(rel, set);
  }
  return anchorCache.get(rel);
}

const docs = ["README.md", "README.es.md", ...walk("grok-bot")].filter((f) => f.endsWith(".md") && exists(f));
const markdownFiles = [...walk("skills").filter((f) => f.endsWith(".md")), ...docs];
for (const file of markdownFiles) {
  let fence = false;
  fs.readFileSync(abs(file), "utf8")
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      if (fence) return;
      const where = `${file}:${index + 1}`;
      for (const [, name] of line.matchAll(/`(seodraft-[a-z0-9-]+)`/g)) {
        if (!skillDirs.includes(name) && !NOT_BUNDLED.has(name)) fail(`${where}: names skill ${name}, which is not in skills/`);
      }
      const prose = line.replace(/(`+)[\s\S]*?\1/g, "");
      for (const [, target] of prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("/")) continue;
        const [filePart, anchor] = target.split("#");
        const resolved = filePart ? path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURIComponent(filePart))) : file;
        const scope = file.startsWith("skills/") ? "skills/" : "";
        if (resolved === ".." || resolved.startsWith("../") || !resolved.startsWith(scope)) {
          fail(`${where}: link ${target} leaves ${scope || "the plugin"}`);
          continue;
        }
        if (!exists(resolved)) {
          fail(`${where}: link ${target} points to a missing file`);
          continue;
        }
        if (anchor && resolved.endsWith(".md") && !anchors(resolved).has(anchor.toLowerCase())) {
          fail(`${where}: link ${target} points to a missing heading`);
        }
      }
    });
}

// Official copies against skills.lock.json
const lock = readJson("skills.lock.json");
if (lock) {
  if (typeof lock.version !== "string" || typeof lock.hash !== "string" || !Array.isArray(lock.skills)) {
    fail("skills.lock.json: needs version, hash and skills");
  } else {
    const packageLines = [];
    const locked = new Set();
    for (const skill of lock.skills) {
      locked.add(skill.name);
      const dir = `skills/${skill.name}`;
      if (!exists(dir)) {
        fail(`${dir}/ is in skills.lock.json but missing`);
        continue;
      }
      const listed = Object.keys(skill.files ?? {});
      const onDisk = walk(dir).map((f) => f.slice(dir.length + 1));
      for (const f of onDisk) if (!listed.includes(f)) fail(`${dir}/${f} is not in skills.lock.json; official skills are copied, never edited`);
      const lines = [];
      for (const f of listed) {
        if (!exists(`${dir}/${f}`)) {
          fail(`${dir}/${f} is missing`);
          continue;
        }
        const hash = sha256(fs.readFileSync(abs(`${dir}/${f}`)));
        if (hash !== skill.files[f]) fail(`${dir}/${f} differs from skills.lock.json; run node scripts/sync-skills.mjs`);
        lines.push(`${f} ${skill.files[f]}\n`);
        packageLines.push(`${skill.name}/${f} ${skill.files[f]}\n`);
      }
      if (hashOfLines(lines) !== skill.hash) fail(`skills.lock.json: ${skill.name} files do not add up to its hash`);
    }
    if (hashOfLines(packageLines) !== lock.hash) fail("skills.lock.json: the files do not add up to the package hash");
    for (const dir of skillDirs) if (dir.startsWith("seodraft-") && !locked.has(dir)) fail(`skills/${dir}/ is not in skills.lock.json`);
    if (exists("skills/seodraft/SKILL.md")) {
      const bundled = fs.readFileSync(abs("skills/seodraft/SKILL.md"), "utf8").match(BUNDLED_LINE);
      if (!bundled) fail("skills/seodraft/SKILL.md: the \"Official skills bundled with this plugin\" line is missing");
      else if (bundled[1] !== lock.version || bundled[2] !== lock.hash) {
        fail(`skills/seodraft/SKILL.md names ${bundled[1]} ${bundled[2]}, skills.lock.json has ${lock.version} ${lock.hash}`);
      }
    }
  }
}

// What this repo writes (the official copies are fixed upstream, not here)
const own = [
  "README.md",
  "README.es.md",
  ".cursor-plugin/plugin.json",
  ...walk("skills/seodraft"),
  ...walk("grok-bot"),
  ...walk("rules"),
].filter((f) => exists(f));
const banned = [
  [/dataforseo/i, "names the data provider"],
  [/(?:US)?\$\s?\d/, "quotes a price"],
  [/\b\d+\s+(?:official\s+)?(?:skills|tools|herramientas)\b|\b\d+\s+skills\s+oficiales\b/i, "counts skills or tools"],
];
for (const file of own) {
  fs.readFileSync(abs(file), "utf8")
    .split(/\r?\n/)
    .forEach((line, index) => {
      for (const [pattern, why] of banned) if (pattern.test(line)) fail(`${file}:${index + 1}: ${why}`);
    });
}

if (errors.length) {
  console.error(`seodraft plugin: ${errors.length} problem${errors.length === 1 ? "" : "s"}\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`seodraft plugin ${manifest.version}: valid (${skillDirs.length} skills, official ${lock.version})`);
