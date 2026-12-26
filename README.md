# seodraft agents

The seodraft plugin for Grok Bot and Cursor, plus agent templates that connect to [seodraft](https://seodraft.app), the SEO agent that writes without AI slop.

[Español](README.es.md)

## What is seodraft?

[seodraft](https://seodraft.app) is an SEO/GEO agent delivered as a remote MCP server at `https://seodraft.app/mcp`. You connect it to the AI you already use (Grok Bot, Claude, ChatGPT, Cursor, or any MCP client) and it runs a full blog workflow:

- **A site audit** that shows what the site ranks for, what it misses and what competitors cover, measured with DataForSEO search data that seodraft includes: you need no DataForSEO account.
- **A content map** of clusters, each drawn from what the audit found.
- **SERP briefs** that summarize intent and what the current top results cover before anything gets written. See [content briefs](https://seodraft.app/features/content-brief).
- **Drafts from evidence you supply.** The agent cites facts you accepted, or the draft doesn't pass. See [E-E-A-T evidence](https://seodraft.app/features/eeat-evidence).
- **Rules against AI slop:** no filler, correct keyword placement, and no [keyword cannibalization](https://seodraft.app/features/keyword-cannibalization) with your existing posts.
- **Publication as your workspace policy allows**, to git or Sanity, or an export of Markdown or HTML.
- **GEO:** whether AI answers (ChatGPT, Gemini, Google AI Overviews) cite your site, and content work when they stop.

The MCP server uses OAuth with dynamic client registration and PKCE, so connecting does not ask you to paste an API key. Details: [seodraft MCP server](https://seodraft.app/features/mcp-server).

### Why "without AI slop"?

Most AI-written posts read the same: a generic intro, padded paragraphs, invented numbers. seodraft runs every draft through rules that flag those patterns, and it won't use a statistic or quote you didn't provide. You can try the same checks on any text with the [AI slop checker](https://seodraft.app/tools/ai-slop), and see which AI crawlers your site lets in with the [AI crawler checker](https://seodraft.app/tools/ai-crawlers).

## What's in this repo

| Path | What it is |
| --- | --- |
| [`.cursor-plugin/plugin.json`](.cursor-plugin/plugin.json), [`mcp.json`](mcp.json), [`skills/`](skills), [`rules/`](rules), [`assets/`](assets) | The seodraft plugin for Grok Bot and Cursor: the MCP server, the skills and an editorial rule |
| [`skills/seodraft/`](skills/seodraft/SKILL.md) | The entry skill: connects seodraft, leads the first conversation and picks the official skill for each job |
| [`skills/seodraft-*`](skills) | The official seodraft skills, copied byte for byte from [seodraft.app/skills](https://seodraft.app/skills). Never edited here |
| [`skills.lock.json`](skills.lock.json) | Version and hashes of those copies |
| [`scripts/`](scripts) | `sync-skills.mjs` refreshes the official copies; `validate.mjs` checks the plugin offline |
| [`grok-bot/`](grok-bot) | The Grok Bot profile and a guide to test the plugin in your own account before it is published |
| [`eve/`](eve) | An [eve](https://eve.dev) agent template (Vercel's agent framework) with a Deploy button |

This repository contains only configuration, prompts, and docs. seodraft itself is a hosted, closed-source service.

## Plans

A new account starts free for 7 days, with no card: the site audit (without AI answers), the content map and one article. After those days its work stays there to read and copy, and continuing needs the plan. During them, publishing, exporting, webhooks, AI visibility and a second article already need the plan; until then they answer `plan_required`. The plan costs USD 10 per month per site, bought on seodraft.app and not through any marketplace; the plugin itself is free and open source. Choose it at [seodraft.app/billing](https://seodraft.app/billing); what it includes is at [seodraft.app/pricing](https://seodraft.app/pricing).

## Connect seodraft

The server URL is the same everywhere:

```text
https://seodraft.app/mcp
```

### Grok Bot

Once the plugin is listed: open **Connect apps**, add **seodraft**, choose **Connect**, and sign in on seodraft.app (you can sign up there). Then tell the bot, in any language, `Set up seodraft for my site`. The entry skill asks for your site's URL, shows what it understood in one message, saves it after you confirm, runs the audit, and walks you to the first problem worth fixing, the content map and the first article. At the end it offers routines and creates only the ones you accept.

Until then, test it in your own account with a custom connector and private skills: [`grok-bot/probar.md`](grok-bot/probar.md) (Spanish).

### Claude

- **claude.ai / Claude Desktop:** Settings → Connectors → Add custom connector. Paste `https://seodraft.app/mcp` and sign in to seodraft when prompted.
- **Claude Code:**

  ```bash
  claude mcp add --transport http seodraft https://seodraft.app/mcp
  ```

  Then run `/mcp` inside Claude Code to finish the sign-in.

### ChatGPT

Turn on developer mode (Settings → Apps → Advanced settings; OpenAI has moved this toggle during 2026, so it may be under Settings → Security and login). Then create an app or connector, paste `https://seodraft.app/mcp` as the MCP server URL, choose OAuth, and sign in to seodraft. On Business and Enterprise workspaces an admin has to allow developer mode first.

### Cursor

One click for the MCP server alone:

[![Add seodraft to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=seodraft&config=eyJ1cmwiOiJodHRwczovL3Nlb2RyYWZ0LmFwcC9tY3AifQ%3D%3D)

Or add it to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "seodraft": {
      "url": "https://seodraft.app/mcp"
    }
  }
}
```

To get the skills and the editorial rule too, install this repository as a plugin. For local testing, copy it (symlinks are not loaded) and reload:

```bash
rsync -a --delete --exclude .git ./ ~/.cursor/plugins/local/seodraft/
```

Then run **Developer: Reload Window** and check **Customize** for the seodraft skills and MCP server.

### eve (Vercel)

The [`eve/`](eve) folder is a complete eve agent with a user-scoped OAuth connection to seodraft through Vercel Connect. See [`eve/README.md`](eve/README.md) for setup and the Deploy button.

### Other MCP clients

Any client that speaks Streamable HTTP and OAuth can connect. Point it at `https://seodraft.app/mcp`; discovery, client registration, and PKCE all start from that URL. Request the scopes `profile`, `email` and `offline_access`, and leave `openid` out.

- **VS Code** (`.vscode/mcp.json`):

  ```json
  {
    "servers": {
      "seodraft": { "type": "http", "url": "https://seodraft.app/mcp" }
    }
  }
  ```

- **Codex CLI:**

  ```bash
  codex mcp add seodraft --url https://seodraft.app/mcp
  ```

seodraft is also listed in the official MCP registry as `app.seodraft/seodraft` and on [Smithery](https://smithery.ai/servers/jorge-5rsf/seodraft).

## Skills

The skills follow the Agent Skills `SKILL.md` format. Grok Bot does not show an MCP server's resources to the model, so the official skills travel inside the plugin instead of being fetched at runtime.

- **[`seodraft`](skills/seodraft/SKILL.md)**, the entry skill. It has no procedure of its own: it connects seodraft, picks the workspace, leads the first conversation and sends each job to the official skill that owns it. It replies in the person's language.
- **The official skills (`seodraft-*`)** hold the procedure: setup, strategy, writing, refresh, the weekly routine, reports, GEO, tasks, the Brain and X Articles. Their text belongs to seodraft and is fixed at [seodraft.app/skills](https://seodraft.app/skills), not here.

When `get_context` reports a `skills.hash` different from the bundled one, the bot reads the new version from seodraft.app/skills for that run.

### Updating the official skills

```bash
node scripts/sync-skills.mjs          # download, verify every hash, replace the copies, record version and hash
node scripts/sync-skills.mjs --check  # compare with seodraft.app/skills without writing; exits 1 when behind
node scripts/validate.mjs             # offline checks, the same CI runs on every pull request
```

The sync script needs Node 18 or newer and nothing else. It verifies each file against its ETag, each skill against its hash and the package against its hash before it writes a byte, and it only replaces `skills/seodraft-*`.

## Support, privacy and terms

- Support: [seodraft.app/support](https://seodraft.app/support)
- Privacy policy, with what seodraft stores and what your agent sends it: [seodraft.app/privacy](https://seodraft.app/privacy)
- Terms of service: [seodraft.app/terms](https://seodraft.app/terms)

## License

[MIT](LICENSE). The license covers the configuration, prompts, and docs in this repository only, not the seodraft service.
