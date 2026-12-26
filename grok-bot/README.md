# seodraft for Grok Bot

The seodraft plugin in this repository is what a Grok Bot customer adds from the marketplace: the MCP server `https://seodraft.app/mcp`, the official seodraft skills and the entry skill [`seodraft`](../skills/seodraft/SKILL.md). The bot replies in the owner's language.

- [`profile.md`](profile.md): name and description for the bot.
- [`probar.md`](probar.md): how to test the plugin in your own Grok Bot account before it is published (Spanish).

## How it works

1. The customer adds seodraft from **Connect apps**, chooses **Connect** and signs in on seodraft.app.
2. In chat, the entry skill picks the site (`list_workspaces`) and passes its `workspaceId` on every call, since several bots can share one account.
3. It asks for the site URL only, reads the site and shows in one message what it understood: business, audience, language, market, competitors when the site shows them, and proposed search phrases. Whatever the site does not show is a question.
4. After the owner confirms, it saves the profile and the phrases, then starts the audit. That order comes from the official `seodraft-setup` skill: each measurement runs once, so the audit needs the profile and the phrases first. The only change from `seodraft-setup` is that the owner confirms everything in one message instead of one question at a time.
5. While the audit runs, it asks what the business knows that nobody else can write. Then it shows the most important problem with its numbers and what it would do, two to four more, the content map and the first article.
6. It offers routines and creates only the ones the owner accepts.

Approving a map or an article, answering a decision, setting the publishing destination or the policy happen in seodraft. The bot gives the link.

Grok Bot does not show an MCP server's resources to the model, so the official skills are bundled in the plugin rather than read from the server. When `get_context` reports a different `skills.hash`, the bot reads the new version from https://seodraft.app/skills for that run, and `node scripts/sync-skills.mjs` brings the bundled copies up to date.

## Routines

Offered at the end of the first conversation, each one opt-in, in the owner's timezone:

- **Weekly desk.** Monday 9:00. Runs `seodraft-weekly`.
- **Daily check.** Weekdays 9:00, also during the free days. Moves the next free step, or acts on what waits for the agent.
- **Monthly report.** Day 1 at 9:00. Runs `seodraft-report`.

Each routine's instruction names its workspace. A run that finds nothing for the agent sends nothing.

Only schedule triggers. Grok Bot webhook routines accept a request only with `Authorization: Bearer <key>`, and seodraft webhooks do not send that header today, so a seodraft event cannot start a routine.

## Plans

A new account starts free for 7 days, with no card: the site audit (without AI answers), the content map and one article. After those days its work can still be read and copied. Publishing at any time, and any work after those days, need the plan: those calls answer `plan_required` and the bot sends the owner to https://seodraft.app/billing. Plans: https://seodraft.app/pricing.

## The earlier Newsroom template

A seodraft Newsroom template (https://x.ai/bot/Myl1xWmL1P20IcicRkCzt) was published from an earlier version of this folder. It downloads the skills at runtime and carries its own playbook. This repository no longer holds that playbook and does not update the template.
