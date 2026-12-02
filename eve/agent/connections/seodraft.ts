import { connect } from "@vercel/connect/eve";
import { defineMcpClientConnection } from "eve/connections";

/**
 * Vercel Connect connector UID for the seodraft MCP server.
 *
 * Create it once from this project with:
 *   vercel connect create https://seodraft.app/mcp --name seodraft
 * then set SEODRAFT_CONNECTOR to the UID the CLI prints.
 * The fallback below is an unverified guess at the UID format (`<type>/<name>`);
 * always prefer the value the CLI returns.
 */
const seodraftConnector = process.env.SEODRAFT_CONNECTOR ?? "seodraft.app/seodraft";

/**
 * seodraft tools that publish or remove a post. They pause for a human
 * decision before they run. Matched as substrings because eve passes the
 * qualified name (`seodraft__<tool>`). The 2.0 MCP names are `publish_post`
 * and `archive`. The workspace policy still applies on top of this pause.
 */
const APPROVAL_REQUIRED_TOOLS = ["publish_post", "archive"];

/**
 * seodraft (https://seodraft.app): an SEO agent exposed as a remote MCP server.
 *
 * Auth is user-scoped OAuth through Vercel Connect. seodraft's authorization
 * server supports dynamic client registration and PKCE, so no client ID or
 * secret is needed. Each person signs in with their own seodraft account, and
 * the token never reaches the model.
 */
export default defineMcpClientConnection({
  url: "https://seodraft.app/mcp",
  description:
    "seodraft SEO desk: 15 MCP tools for workspaces, context, attention, the pipeline, " +
    "posts, audits, the content map, research, and topics. publish_post and archive " +
    "pause for approval here; the workspace policy also applies. GEO runs, usage, and " +
    "webhooks are HTTP API calls and are not on this connection.",
  auth: connect(seodraftConnector),
  approval: ({ toolName }) =>
    APPROVAL_REQUIRED_TOOLS.some((tool) => toolName.includes(tool))
      ? "user-approval"
      : "not-applicable",
});
