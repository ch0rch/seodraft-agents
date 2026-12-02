# seodraft Newsroom for Grok Bot

A ready-made [Grok Bot](https://x.ai/bot) template that runs the SEO/GEO editorial desk of one site on [seodraft](https://seodraft.app). It replies in the owner's language.

**Template:** https://x.ai/bot/Myl1xWmL1P20IcicRkCzt

The playbook and the bot profile this template was published from are in this folder: [`newsroom-skill/SKILL.md`](newsroom-skill/SKILL.md) and [`profile.md`](profile.md).

## What it does

Audit, then a content map, then a calendar. For each post it writes a brief, drafts from evidence you supply (nothing invented), runs seodraft's rules, and publishes only as the workspace policy allows. It refreshes pages that fall behind, follows up on lost AI citations (GEO), and can write a report. When nothing is waiting for it, it stays quiet.

## Set up

1. Open the template link above and create your bot from it.
2. Grok Bot templates do not carry custom MCP servers. In the bot's first conversation, tell it: `Add this MCP server: https://seodraft.app/mcp`, then complete the seodraft OAuth sign-in.
3. A 7-day trial needs a card. Leave it at https://seodraft.app/billing. Nothing is charged if you cancel within the trial.

## Pricing

Three monthly plans. Sites, people, and search data are included in each plan. Connecting your own DataForSEO account is optional; the calls then run on that balance instead of the data included in the plan.

| Plan | Price | Included |
| --- | --- | --- |
| Emprendedor | $10/month | 1 site, 1 person, $5 of data |
| Freelance | $29/month | 3 sites, 5 people, $15 of data |
| Pro | $79/month | 8 sites, 10 people, $40 of data |

An archived site does not count. People are counted across all of your sites, and an agent does not take a seat. See [pricing](https://seodraft.app/pricing).

## Skills

- **seodraft-newsroom** is the playbook, and it is included in the template. Source: [`newsroom-skill/SKILL.md`](newsroom-skill/SKILL.md).
- The **7 official skills** (`seodraft-setup`, `seodraft-strategy`, `seodraft-write`, `seodraft-refresh`, `seodraft-weekly`, `seodraft-report`, `seodraft-geo`) are not copied into the bot. It downloads them at runtime from https://seodraft.app/skills, and downloads them again when `get_context` reports a different `skills.hash`.

The MCP server exposes 15 tools: `list_workspaces`, `get_context`, `update_context`, `get_attention`, `get_pipeline`, `get_post`, `save_post`, `publish_post`, `archive`, `run_audit`, `get_job`, `get_map`, `save_map`, `research`, and `save_topics`. GEO runs, usage, and webhooks are HTTP API calls and need an API key you create. The bot cannot create keys, loosen the policy, or set the destination.

## Routines

The bot offers these at the end of onboarding and creates one only if you say yes. It never creates the webhook routine and the daily check together.

- **Weekly desk.** Monday 9:00 in your timezone, timing flexible. Runs the official `seodraft-weekly` skill. Stays quiet when nothing is for it.
- **seodraft events.** A webhook trigger. Reads what is waiting and acts only on items for the agent. Stays quiet when the list is empty.
- **Daily check.** Weekdays at 8:30, only if you have no webhook. Same job as the events routine.
- **Monthly report** (opt-in). Day 1 of the month at 9:00. Runs `seodraft-report`.
- **Monthly refresh** (opt-in). Day 15 at 10:00. Proposes 1 to 3 pages to refresh, and does not refresh them without a yes unless the workspace policy and `seodraft-refresh` allow it.

## Registering the Grok Bot webhook in seodraft

1. Create the webhook-trigger routine. The routine panel shows its webhook URL.
2. Open https://seodraft.app/profile#agents (owner role), Webhooks, and paste that URL (public https, default port). Choose events, or leave the list empty for all of them. Alternatively, a key with the `admin` scope calls `create_webhook`.
3. Plan limits on webhook endpoints: Emprendedor 1, Freelance 3, Pro 10, across the account.
4. seodraft sends `X-Seodraft-Event`, `X-Seodraft-Delivery`, and an HMAC `X-Seodraft-Signature`, and no custom headers. Grok Bot routine webhooks have a separate sender key you copy from the routine panel. Whether that key can ride in the URL is unconfirmed, so after registering, trigger one event (or use the panel test) and check that the routine fired. If it does not, keep the daily check instead.
5. The bot cannot verify the HMAC. It treats the payload as a hint and re-reads `get_attention` before acting.
