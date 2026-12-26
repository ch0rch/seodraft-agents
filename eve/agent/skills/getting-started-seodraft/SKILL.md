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
2. Fetch https://seodraft.app/skills. The JSON lists a package `hash` and, for each skill, a `url` and `files`. Download each skill's `SKILL.md` and the files it lists. Keep the package hash.
3. On every run, after `get_context`, if `skills.hash` differs from the saved hash, download the package again and save the new hash.

Connect the MCP server `https://seodraft.app/mcp` and finish the OAuth sign-in. A new account starts free for 7 days, with no card: the site audit (without AI answers), the content map and one article. Publishing, and continuing after those days, need the plan, chosen at https://seodraft.app/billing. Search data is included. Connecting an own DataForSEO account is optional.

Webhooks are not an MCP tool. They use the HTTP API and need an API key the owner creates.

Reply in the owner's language. Do not invent figures, customers, quotes, or URLs. Publish only as the workspace policy allows, and never past failing rules.
