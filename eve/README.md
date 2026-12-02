# seodraft desk: eve agent template

An [eve](https://eve.dev) agent that runs an SEO desk through [seodraft](https://seodraft.app), the SEO agent that writes without AI slop. The agent connects to the seodraft MCP server at `https://seodraft.app/mcp` and follows the official skills seodraft serves at runtime: audit, map, briefs, evidence-based drafts, the rules, and publication as the workspace policy allows. `publish_post` and `archive` also pause for your approval in this template.

eve is Vercel's open-source agent framework (currently in beta). This template was written against eve `0.67.x`.

## What's inside

```text
agent/
  agent.ts                         # model config (default from `eve init`)
  instructions.md                  # always-on rules for the desk
  channels/eve.ts                  # eve's HTTP channel (scaffold default auth)
  connections/seodraft.ts          # seodraft MCP connection, user-scoped OAuth via Vercel Connect
  skills/
    getting-started-seodraft/      # points at seodraft.app/start and the official runtime skills
    seodraft-content-desk/         # retired 1.x pointer; sends the agent to those skills
```

The connection puts `publish_post` and `archive` behind human approval. Everything else on the MCP connection runs without a prompt. The workspace policy still applies: the agent publishes only as that policy allows. GEO runs, usage, and webhooks are not MCP tools; they need an API key on the HTTP API.

## Requirements

- Node.js 24 or newer
- A seodraft account. The 7-day trial at https://seodraft.app/billing needs a card; nothing is charged if you cancel within the trial. Plans are Emprendedor $10, Freelance $29, and Pro $79 per month, with sites, people, and data included per plan (1 site and $5 of data, 3 sites and $15, 8 sites and $40).
- Search data is included. Connecting your own DataForSEO account is optional.
- A Vercel account for Vercel Connect (OAuth) and deployment.

No API keys or secrets are stored in this template. seodraft's authorization server supports dynamic client registration and PKCE, so there's no client ID or secret to paste.

## Set up

```bash
npm install
npx eve link                     # link or create a Vercel project
npm install -g vercel            # if you don't have the Vercel CLI
vercel connect create https://seodraft.app/mcp --name seodraft
vercel connect attach <connector-uid> --yes
vercel env pull
```

Set `SEODRAFT_CONNECTOR` to the connector UID the CLI printed (in `.env.local` for local dev and in the Vercel project environment). If you don't set it, the connection falls back to `seodraft.app/seodraft`, which is only a guess at the UID format.

Then run the agent:

```bash
npm run dev
```

### About user-scoped auth

The seodraft connection is user-scoped: each person signs in to their own seodraft account, and the token never reaches the model. eve can only start that sign-in when the session belongs to an authenticated user (`principalType: "user"`). In practice that means:

- **Slack or another platform channel:** these attach a user principal for the sender by default. Add one with `npx eve add channel/slack`.
- **Your own web app:** replace `placeholderAuth()` in `agent/channels/eve.ts` with your app's auth so it returns a user principal. See [eve authentication](https://eve.dev/docs/guides/auth-and-route-protection).
- **Schedules:** a cron-triggered run has no user, so a user-scoped connection fails with `principal_required`. Start recurring work from a user-authenticated channel instead.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fch0rch%2Fseodraft-agents%2Ftree%2Fmain%2Feve&project-name=seodraft-eve-agent&repository-name=seodraft-eve-agent)

The button clones only this `eve/` folder into a new repository and Vercel project. After the first deploy, create and attach the seodraft connector (the `vercel connect` commands above) from the new project, set `SEODRAFT_CONNECTOR`, and redeploy.

From a local checkout you can also deploy with:

```bash
npx eve deploy
```

Before exposing the agent to browsers, replace `placeholderAuth()` in `agent/channels/eve.ts`. The scaffold default rejects production browser requests on purpose.

## Links

- seodraft: https://seodraft.app
- seodraft MCP server: https://seodraft.app/features/mcp-server
- Free AI slop checker: https://seodraft.app/tools/ai-slop
- eve docs, MCP connections: https://eve.dev/docs/connections/mcp
- Vercel Connect: https://vercel.com/docs/connect

## License

MIT, covering the files in this repository only. seodraft itself is a hosted, closed-source service.
