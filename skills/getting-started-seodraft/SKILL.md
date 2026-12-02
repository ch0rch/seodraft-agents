---
name: getting-started-seodraft
description: >-
  Use the first time someone works with seodraft, or when the official skills
  are not loaded yet. Points at https://seodraft.app/start and the skills
  seodraft serves at runtime. Do not follow a copied procedure.
---

# Getting started with seodraft

This file does not contain the procedure. Fetch it live and follow that text over anything remembered from an older seodraft.

1. Read https://seodraft.app/start once when connecting.
2. Fetch https://seodraft.app/skills. The JSON lists a package `hash` and, for each skill, a `url` and `files`. The seven official skills are `seodraft-setup`, `seodraft-strategy`, `seodraft-write`, `seodraft-refresh`, `seodraft-weekly`, `seodraft-report`, and `seodraft-geo`. `seodraft-write` also lists `standard.md` and `templates.md`. Download each skill's `SKILL.md` and the files it lists. Keep the package hash.
3. On every run, after `get_context`, if `skills.hash` differs from the saved hash, download the package again and save the new hash.

Connect the MCP server `https://seodraft.app/mcp` and finish the OAuth sign-in. The server exposes 15 tools. A 7-day trial needs a card at https://seodraft.app/billing; nothing is charged if the owner cancels within the trial. Search data is included in the plan. Connecting an own DataForSEO account is optional.

GEO runs, usage, and webhooks are not MCP tools. They use the HTTP API and need an API key the owner creates.

Reply in the owner's language. Do not invent figures, customers, quotes, or URLs. Publish only as the workspace policy allows, and never past failing rules.
