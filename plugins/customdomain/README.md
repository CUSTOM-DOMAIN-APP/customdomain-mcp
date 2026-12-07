# CustomDomain™ plugin

CustomDomain™ lets a software product give its customers their own domains. This plugin connects Claude to the hosted CustomDomain™ MCP server so it can set up applications, the widget, keys and webhooks, and explain a connection that is not live yet. A person connects a domain with the embedded widget. DNS records and HTTPS certificates are handled by the service; Claude never asks anyone to paste a DNS record into a tool.

## What it adds

- **MCP server** `customdomain` at `https://mcp.customdomain.ai/mcp` (remote, streamable HTTP, OAuth sign in). The tools are listed in [TOOLS.md](https://github.com/CUSTOM-DOMAIN-APP/customdomain-mcp/blob/main/TOOLS.md).
- **Skills** that teach Claude the order of calls:
  - `configure-application`: create an application, say where domains point and test the embed.
  - `connect-a-domain`: pick the application, get the widget steps and watch connections.
  - `fix-a-domain`: read what public DNS shows, check again, and read certificate state.
  - `get-started`: what CustomDomain™ does and which skill to use.
  - `integrate-widget`, `setup-webhooks`, `go-live-checklist`, `debug-failed-connection`: for a software company building the widget into its product. They use the REST API and the SDK, not the MCP tools.

The skills are generated from [`skills/`](../../skills) at the repository root. Do not edit the copies in this folder.

## Sign in

The first tool call opens a CustomDomain™ sign in in your browser. You choose the workspace and the scopes to grant. The sign in shows the scopes to grant: `domains:read`, `domains:connect`, `stats:read`, `audit:read`, `app:read`, `app:write`, `tokens:mint`, `member:read`, `member:manage` and `keys:manage`. A workspace scope works only while you still hold that permission in the workspace, and an agent never acts as an owner. You can revoke the grant at any time in the console at [app.customdomain.ai](https://app.customdomain.ai). No API key is stored in this plugin.

## Data it sends

The plugin itself contains no code; everything goes through the MCP server above, and only to `mcp.customdomain.ai`. Tool calls carry what the tool needs: application and connection ids, domain names and webhook settings. Nothing else from your conversation or files is sent. See the privacy policy at [customdomain.ai/privacy](https://customdomain.ai/privacy).

## Safety

Changes that are hard to undo need the person's explicit yes, and the server enforces it: the tool repeats the id of what it changes in `confirm`. The skills tell Claude to ask first and never to fill that value on its own.

## Install in Claude Code

```
/plugin marketplace add CUSTOM-DOMAIN-APP/customdomain-mcp
/plugin install customdomain@customdomain
```

## Links

- Docs: [docs.customdomain.ai/docs/mcp/overview](https://docs.customdomain.ai/docs/mcp/overview)
- Product page: [customdomain.ai/mcp-server](https://customdomain.ai/mcp-server)
- Console: [app.customdomain.ai](https://app.customdomain.ai)

## License

MIT. See [LICENSE](LICENSE).
