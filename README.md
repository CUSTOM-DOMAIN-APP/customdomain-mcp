<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/customdomain-mark-dark.png"><img src=".github/media/customdomain-mark.png" alt="CustomDomain" width="56"></picture></p>
<h1 align="center">CustomDomain™ MCP</h1>
<p align="center"><b>The hosted MCP server for teams that embed the CustomDomain™ widget: connect, check and fix your users' domains from your agent.</b></p>
<p align="center"><a href="https://registry.modelcontextprotocol.io/v0/servers?search=ai.customdomain%2Fmcp"><img src="https://img.shields.io/badge/MCP%20registry-ai.customdomain%2Fmcp-1c1917?style=flat&logo=modelcontextprotocol&logoColor=white" alt="MCP registry"></a> <a href="https://github.com/CUSTOM-DOMAIN-APP/customdomain-mcp/releases"><img src="https://img.shields.io/github/v/release/CUSTOM-DOMAIN-APP/customdomain-mcp?style=flat&color=1c1917&logo=github&logoColor=white&label=release" alt="release"></a> <a href="https://docs.customdomain.ai/docs/mcp/overview"><img src="https://img.shields.io/badge/docs-MCP-1c1917?style=flat" alt="docs"></a> <a href="https://www.producthunt.com/products/custom-domain"><img src="https://img.shields.io/badge/Product%20Hunt-CustomDomain-1c1917?style=flat&logo=producthunt&logoColor=white" alt="Product Hunt"></a></p>
<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/widget-flow-dark.png"><img src=".github/media/widget-flow-light.png" alt="The CustomDomain widget: your user types their domain, signs in at their provider, and it goes live" width="860"></picture></p>

This is the official CustomDomain™ product MCP server. Its only endpoint is `https://mcp.customdomain.ai/mcp`,
listed in the official MCP registry as `ai.customdomain/mcp`. No other host serves it, so a server at any other
address that presents itself as CustomDomain™ is not this one.

The hosted server lets Claude and other AI agents build and run a custom domain integration: applications, where
customer domains point, API keys, the widget token and embed setup, webhooks, and the state of every connection.
A person connects a domain with the embedded widget.

**Status:** Production · server 0.9.0

[Website](https://customdomain.ai) · [Docs](https://docs.customdomain.ai/docs) · [Console](https://app.customdomain.ai) · [Product page](https://customdomain.ai/mcp-server) · [MCP docs](https://docs.customdomain.ai/docs/mcp/overview) · [Tool reference](./TOOLS.md) · [Pricing](https://customdomain.ai/pricing)

**Install:** [![Install in VS Code](https://img.shields.io/badge/VS%20Code-install%20server-1c1917?style=flat&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=customdomain&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.customdomain.ai%2Fmcp%22%7D)
[![Install in VS Code Insiders](https://img.shields.io/badge/VS%20Code%20Insiders-install%20server-1c1917?style=flat&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=customdomain&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.customdomain.ai%2Fmcp%22%7D&quality=insiders)
· Claude Code, Claude Desktop and Cursor: [Quickstart](#quickstart) · GitHub Copilot cloud agent: [configuration](#github-copilot-cloud-agent)

## What CustomDomain™ MCP does

The server lists the tools of the [tool reference](./TOOLS.md), each with its arguments and the scope it needs.
They fall into these groups:

- **Applications**: list, read, create and change the applications a product embeds the widget with.
- **Where customer domains point**: read and set the target.
- **API keys**: list, create and revoke. A secret is shown once, when it is made.
- **Widget**: get the embed steps and mint a short lived widget token to test an embed.
- **Webhooks**: list, create, test and delete endpoints, and read recent deliveries.
- **Connections**: list them, check one, check it again, check its certificate and diagnose why it is not live.
- **Workspace**: usage, members and the audit log.

Anything that cannot be undone repeats the id of what it changes in `confirm`.

The 29 tools the hosted server lists (required arguments are bold; a destructive tool asks the person first):

| Tool | What it does | Kind | Arguments |
|---|---|---|---|
| `check-connection-status` | Read the live status of a domain connection by its connectionId (jobId is the same id under its older name), and get the DNS records to add in the records field. connected:true is the terminal signal; status is one of pending, propagating, live, failed, and errorCode says why a connection failed. managed:true means CustomDomain™ can repair the domain on its own; text read from DNS or worded by another party is returned under untrustedObserved. | read only | `connectionId`, `jobId` |
| `list-connections` | List the domains connected across the account to inventory, monitor, and reconcile a whole portfolio, not just one job. | read only | `cursor`, `dnsHosting`, `limit`, `status` |
| `check-certificate-status` | Read the HTTPS certificate of a connected domain: issuer, expiry, days left, whether renewal is failing and the last error. | read only | **`connectionId`** |
| `recheck-connection` | Re-run a connection's DNS check now instead of waiting for the next scheduled one: a failed connection re-enters verification, a live one is checked for drift. | changes state, safe to repeat | **`connectionId`**, `dryRun` |
| `diagnose-connection` | Explain, record by record, what public DNS shows for a connection and what the user still has to do: each record is found, missing or mismatch with what DNS answers today, plus the issues that explain it (a hostname typed in the Name field, a proxy in front, a leftover record). | read only | **`connectionId`** |
| `get-widget-setup` | Get what a developer needs to embed the CustomDomain™ widget (customdomain-js) in their own product so their users connect their own domains: the npm package and install command, the server step that gets a widget token for the browser, the browser snippet that opens the connect modal, the React variant, and the docs links. | read only | `applicationId` |
| `list-applications` | List the workspace's applications: id, name, environment, sandbox, connect target, DNS hosting setting and creation time. | read only | `cursor`, `limit` |
| `get-application` | Get one application of the workspace by id: name, environment, sandbox, connect target, DNS hosting setting and whether end users may save a provider key. | read only | **`applicationId`** |
| `create-application` | Create an application in the workspace, the unit a product embeds the widget with. | changes state | **`name`**, `confirm`, `dryRun`, `environment`, `sandbox` |
| `update-application` | Change an application's settings: its name, its DNS hosting offer (off, offer or prefer, and the target DNS host), and whether end users may save a provider key for later. | destructive | **`applicationId`**, `confirm`, `dnsHostingMode`, `dnsHostingTarget`, `dryRun`, `endUserSavedAccess`, `name` |
| `get-connect-target` | Read where an application's connected domains point: CustomDomain™'s own servers (mode edge) or the integrator's own servers (mode custom, with a CNAME target and apex IPv4 addresses), and how many existing domains a change would move. | read only | **`applicationId`** |
| `set-connect-target` | Point an application's domains at the integrator's own servers (a CNAME target, plus IPv4 addresses for root domains) or back at CustomDomain™'s own servers (an empty cnameTarget). | destructive | **`applicationId`**, **`cnameTarget`**, `apexIpv4`, `confirm`, `confirm_code`, `dryRun` |
| `mint-widget-token` | Mint a short lived widget token (15 minutes) that opens the connect flow for one application, optionally bound to one hostname and one end user. | changes state | **`applicationId`**, `confirm`, `domain`, `dryRun`, `endUserEmail`, `endUserRef` |
| `list-api-keys` | List an application's API keys: id, name, prefix, environment, scopes, whether it is the default key, when it was last used, and whether it was revoked. | read only | **`applicationId`**, `cursor`, `limit` |
| `create-api-key` | Create an API key for an application. | changes state | **`applicationId`**, `confirm`, `dryRun`, `environment`, `expires_at`, `idempotencyKey`, `scopes` |
| `revoke-api-key` | Revoke an API key. | destructive | **`applicationId`**, **`keyId`**, `confirm`, `confirm_code`, `dryRun` |
| `list-webhooks` | List the workspace's webhook endpoints: id, application, URL, subscribed events and creation time. | read only | `applicationId`, `cursor`, `limit` |
| `create-webhook` | Register a webhook endpoint (an https URL) for domain events on an application: the one named by applicationId, or the sign-in's own application when it is left out. | changes state | **`url`**, `applicationId`, `confirm`, `dryRun`, `events`, `idempotencyKey` |
| `update-webhook` | Change a webhook endpoint's URL, its events, or both, without a new endpoint or a new signing secret. | destructive | **`webhookId`**, `confirm`, `dryRun`, `events`, `url` |
| `test-webhook` | Send a signed test event to a webhook endpoint now and report the delivery: the HTTP status the endpoint answered, whether it counted as delivered, and any error. | changes state | **`webhookId`**, `confirm`, `dryRun` |
| `delete-webhook` | Delete a webhook endpoint; it receives no more events. confirm repeats the endpoint's id. dryRun: true says what would happen without doing it. | destructive | **`webhookId`**, `confirm`, `dryRun` |
| `list-webhook-deliveries` | List recent webhook delivery attempts, newest first: event type, domain, endpoint URL, attempts, the status code the endpoint answered, whether it was delivered and the error. | read only | `applicationId`, `cursor`, `eventType`, `limit` |
| `list-members` | List the workspace's members and open invitations: id, email, role (owner, admin, member or viewer), status (active, pending or expired), who invited them and when an invitation expires. | read only | `cursor`, `limit` |
| `invite-member` | Invite a person to the workspace by email with a role of admin, member or viewer. | changes state | **`email`**, **`role`**, `confirm`, `dryRun` |
| `change-member-role` | Change a member's role to admin, member or viewer. | destructive | **`memberId`**, **`role`**, `confirm`, `confirm_code`, `dryRun` |
| `remove-member` | Remove a member from the workspace, or withdraw an open invitation. | destructive | **`memberId`**, `confirm`, `confirm_code`, `dryRun` |
| `read-audit-log` | Read the workspace's audit log, newest first: who did what to which target and when. | read only | `action`, `cursor`, `limit` |
| `get-usage` | Read the workspace's plan usage for a billing period: the plan, the domains used against the quota, what remains, whether the quota is enforced and the billing state. | read only | `period` |
| `get-analytics` | Read how customers' domains are doing over the last days: how many connection attempts started and finished, how many connections are live, pending or failed, the live rate, the median time to go live, and a count for each day. | read only | `applicationId`, `days` |

## Quickstart

Most clients sign in with OAuth, so there is no key to copy: a browser opens, a person approves what the agent
may do, and the agent gets a scoped token. Clients that cannot sign in use an API key from the console at
[app.customdomain.ai](https://app.customdomain.ai) (**API & SDK**). Keys look like `cd_live_...` or
`cd_test_...` (older `sk_live_` / `sk_test_` keys keep working). Keep a key in an environment variable, never in
a file you commit.

To give a project its key without copying one, run this in the project. It opens a page where you approve the
sign-in, then creates a key and writes `CUSTOMDOMAIN_API_KEY` and `CUSTOMDOMAIN_APPLICATION_ID` to `.env.local`:

```bash
npx @customdomain/cli init
```

The [CLI](https://github.com/CUSTOM-DOMAIN-APP/customdomain-cli) is also on Homebrew:
`brew install custom-domain-app/tap/customdomain`.

**Claude Code plugin**, the server plus skills that teach Claude the order of calls (diagnose a connection, build the
widget into a product, set up webhooks). See [plugins/customdomain](plugins/customdomain):

```
/plugin marketplace add CUSTOM-DOMAIN-APP/customdomain-mcp
/plugin install customdomain@customdomain
```

**Codex and ChatGPT plugin**, the same connection skills packaged for OpenAI. Add the marketplace in Codex:

```
codex plugin marketplace add CUSTOM-DOMAIN-APP/customdomain-mcp
```

The package is [plugins/customdomain-openai](plugins/customdomain-openai). To use the server in ChatGPT yourself,
open chatgpt.com/plugins, choose **Add custom MCP server**, enter `https://mcp.customdomain.ai/mcp`, pick OAuth and
sign in.

**Claude Code**, the server only, sign in with OAuth:

```bash
claude mcp add --transport http customdomain https://mcp.customdomain.ai/mcp
# then run /mcp inside Claude Code and sign in
```

or with an API key from your environment:

```bash
claude mcp add --transport http customdomain https://mcp.customdomain.ai/mcp \
  --header "Authorization: Bearer $CUSTOMDOMAIN_API_KEY"
```

**Claude Desktop**: Settings → Connectors → **Add custom connector**. Enter the URL
`https://mcp.customdomain.ai/mcp`, add it, then choose **Connect** and sign in (OAuth).

**Cursor** cannot sign in to a new server by itself yet, so it uses a key. Put this in your user-level
`~/.cursor/mcp.json`, not in a project's `.cursor/mcp.json` that gets committed, and set
`CUSTOMDOMAIN_API_KEY` in the environment Cursor starts from:

```json
{
  "mcpServers": {
    "customdomain": {
      "url": "https://mcp.customdomain.ai/mcp",
      "headers": { "Authorization": "Bearer ${env:CUSTOMDOMAIN_API_KEY}" }
    }
  }
}
```

**Any HTTP client**: the endpoint is plain JSON-RPC 2.0, so you can call a tool with curl:

```bash
curl -X POST https://mcp.customdomain.ai/mcp \
  -H "Authorization: Bearer $CUSTOMDOMAIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"list-connections","arguments":{}}}'
```

The console's **MCP server** page has copy-and-paste setup for these and for Codex, VS Code, ChatGPT and other
clients, plus a connection test.

### VS Code

The install badges at the top add this entry. You can also put it in `.vscode/mcp.json` yourself, or run
**MCP: Add Server**:

```json
{
  "servers": {
    "customdomain": { "type": "http", "url": "https://mcp.customdomain.ai/mcp" }
  }
}
```

The entry holds no key. The server answers the first request with a `401` whose `WWW-Authenticate` header names
its [protected-resource metadata](https://mcp.customdomain.ai/.well-known/oauth-protected-resource), and that
document names `https://api.customdomain.ai` as the authorization server (authorization code with PKCE, and
dynamic client registration). A client that follows the challenge, as VS Code documents it does, opens a browser
for a person to sign in and approve the scopes. To use an API key instead, add a header that VS Code asks for
once and stores as a secret:

```json
{
  "servers": {
    "customdomain": {
      "type": "http",
      "url": "https://mcp.customdomain.ai/mcp",
      "headers": { "Authorization": "Bearer ${input:customdomain-key}" }
    }
  },
  "inputs": [
    { "type": "promptString", "id": "customdomain-key", "description": "CustomDomain™ API key", "password": true }
  ]
}
```

### GitHub Copilot cloud agent

Copilot cloud agent (the coding agent that works on issues and pull requests) does not support remote MCP
servers that sign in with OAuth, so it sends the credential as a header. In the repository, open **Settings →
Copilot → MCP servers**, paste this configuration and save it:

```json
{
  "mcpServers": {
    "customdomain": {
      "type": "http",
      "url": "https://mcp.customdomain.ai/mcp",
      "headers": { "Authorization": "$COPILOT_MCP_CUSTOMDOMAIN_AUTH" },
      "tools": [
        "list-connections",
        "check-connection-status",
        "check-certificate-status",
        "diagnose-connection",
        "get-widget-setup"
      ]
    }
  }
}
```

Then add an Agents secret named `COPILOT_MCP_CUSTOMDOMAIN_AUTH` (Copilot only passes secrets whose names start
with `COPILOT_MCP_`). Its value is the whole header value, `Bearer ` followed by one of:

- an API key from the console's **API & SDK** page (`cd_live_...`), which acts for the whole workspace, or
- `APPLICATION_ID:CLIENT_SECRET` for an application created with `POST /v1/applications`, which returns the
  secret once. The server exchanges the pair for a 15 minute token on every request, the same exchange
  `POST https://mcp.customdomain.ai/token` does with the `client_credentials` grant, and the agent acts for
  that one application. An application created in the console never shows its secret, so use an API key for
  those.

The `tools` list keeps the agent to reading and diagnosis. Add a tool name to it only when you want the agent
to call that tool without asking.
## Client support

| Client | How it connects | Notes |
|---|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/claude/e7e5e4"><img src="https://cdn.simpleicons.org/claude/1c1917" alt="Claude" width="18" height="18"></picture> Claude Code | Native streamable HTTP | `claude mcp add --transport http`; sign in with `/mcp`, or pass a key header |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/claude/e7e5e4"><img src="https://cdn.simpleicons.org/claude/1c1917" alt="Claude" width="18" height="18"></picture> Claude Desktop | Custom connector | Settings → Connectors → Add custom connector; signs in with OAuth |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/cursor/e7e5e4"><img src="https://cdn.simpleicons.org/cursor/1c1917" alt="Cursor" width="18" height="18"></picture> Cursor | Native HTTP with headers | `~/.cursor/mcp.json` with the key from an environment variable; no sign-in yet |
| ChatGPT | Custom MCP server in a workspace, or the OpenAI plugin | Signs in with OAuth; it cannot send an API key |
| Anything else | `POST /mcp`, JSON-RPC 2.0 | Follow the 401 to sign in, or send a Bearer in the `Authorization` header |

The tool names and descriptions are public at
[`/.well-known/agent/mcp.json`](https://mcp.customdomain.ai/.well-known/agent/mcp.json). Calling a tool, and
`initialize` and `tools/list` over MCP, need a sign in or a key.

## Skills

Agent skills (the open [Agent Skills](https://agentskills.io) format) teach a coding agent the order of calls and
how to build the widget into a product. They live in [`skills/`](skills), the one source, and both plugins are
generated from it.

| Skill | What it does |
|---|---|
| `get-started` | What CustomDomain™ does and which skill to use |
| `connect-a-domain` | Set up the widget so a product's users connect their own domains |
| `fix-a-domain` | Find out why a connection is not live and check it again |
| `integrate-widget` | Add the widget to Next.js, React, Vue or plain JavaScript, with a server route for the token |
| `setup-webhooks` | Register an endpoint, verify signatures, handle retries |
| `go-live-checklist` | Move an integration from the Sandbox to real customers |
| `debug-failed-connection` | Work out why a customer's connection will not go live |

Install them with the plugins above. To change a skill, edit `skills/` and run `node scripts/build-plugins.mjs`;
CI runs it with `--check`.

## Conventions

**`connected: true` is the completion signal.** Status strings are informative; the boolean is what you branch
on.

**A call that cannot be taken back carries the person's yes.** `set-connect-target`, `revoke-api-key`,
`delete-webhook` and `remove-member` repeat the id of what they change in `confirm`. A call without it is
refused before anything happens.

## Authentication

`POST /mcp` accepts these bearer credentials.

| Credential | Issued by | Acts for |
|---|---|---|
| API key `cd_live_` / `cd_test_` | The console, **API & SDK**. A key you create is shown once. | The whole workspace |
| JWT from `POST /token` | `client_credentials` exchange using `application_id` + `client_secret`. Expires in 15 minutes. | One application |
| `CLIENT_ID:CLIENT_SECRET` | The shortcut for hosts that cannot run the token exchange | One application |
| Delegated agent token | OAuth at `https://api.customdomain.ai`: authorization code with PKCE, a person approves the scopes | Only the approved scopes |

```bash
curl -X POST https://mcp.customdomain.ai/token \
  -u "<APPLICATION_ID>:<CLIENT_SECRET>" \
  -d "grant_type=client_credentials"
# -> { "access_token": "eyJ...", "token_type": "Bearer", "expires_in": 900 }
```

`APPLICATION_ID` and `CLIENT_ID` are the same value under two names.

An agent token carries the scopes its person approved: `domains:read`, `domains:connect`, `stats:read`,
`audit:read`, `app:read`, `app:write`, `tokens:mint`, `member:read`, `member:manage` and `keys:manage`. The tools
each scope allows are in [TOOLS.md](./TOOLS.md#scopes). A token without the tool's scope gets JSON-RPC error
`-32003`, `insufficient_scope`, which names the scope it needed. See
[Agent access](https://docs.customdomain.ai/docs/agents/overview) and
[Authentication](https://docs.customdomain.ai/docs/authentication/overview).

Prefer an agent token or an application scoped JWT for anything an agent touches: a leaked `cd_live_` key carries
the whole workspace.

## Rate limits

Tool calls are limited per caller. Over the limit the call answers a tool failure with `error: "rate_limited"`
and `retryAfterSeconds`; wait that long, then retry.

## Connection status and errors

Connections move `pending`, `propagating`, `live`. `failed` is a diagnosis, not an ending: `diagnose-connection`
says what is wrong, and `recheck-connection` checks again once it is fixed. Poll every 30 to 60 seconds; faster
gains nothing. The full lifecycle is at [Connections](https://docs.customdomain.ai/docs/concepts/connections).

A malformed call fails at the JSON-RPC layer (`-32602` for invalid or missing arguments, `-32601` for an
unknown tool). A call that was refused comes back as a tool result flagged `isError: true`, in one shape:

```json
{ "success": false, "error": "not_found", "message": "No such application." }
```

Branch on `error`; show `message`. The full list is in [TOOLS.md](./TOOLS.md#errors).

## Settings for a client

| Setting | Required | Purpose |
|---|---|---|
| Endpoint URL | yes | `https://mcp.customdomain.ai/mcp` |
| `Authorization` header | unless the client signs in | `Bearer cd_live_...`, a JWT from `/token`, or `CLIENT_ID:CLIENT_SECRET` |
| Token URL | only for `/token` JWTs | `https://mcp.customdomain.ai/token` |

Keep the key out of the config file where your client supports it. Never paste a literal key into a repository, a
`.cursor/mcp.json` you commit, or an issue.

## Checking this repository

The repository holds two JSON manifests, the skills and three Markdown documents:

```bash
jq -e . server.json glama.json > /dev/null && echo "manifests parse"
node scripts/build-plugins.mjs --check
node scripts/check-live-tools.mjs
```

`server.json` follows the MCP registry schema it declares (the `description` is at most 100 characters). The
skill check fails when a skill names a tool that [TOOLS.md](./TOOLS.md) does not list. The live tool check,
`scripts/check-live-tools.mjs`, reads the live manifest and fails when the tool names in the first table of
[TOOLS.md](./TOOLS.md) or in `server.json` differ from the tools the hosted server lists (it notes a version
difference, and fails on it with `--strict-version`). The manifest is public, so a quick look needs nothing:

```bash
curl -s https://mcp.customdomain.ai/.well-known/agent/mcp.json | jq '{version, tools: (.tools | length)}'
```

## Versioning

One version number describes the server: the `version` in the registry entry, in
[`/.well-known/agent/mcp.json`](https://mcp.customdomain.ai/.well-known/agent/mcp.json) and in `server.json`
here. The current version is **0.9.0**. Every version has a [CHANGELOG.md](./CHANGELOG.md) entry. Pin your
integration to tool names and to the `connected` boolean, not to a version string.

## Known limitations

- **A person connects a domain with the embedded widget.** The server shows the state of every connection and
  diagnoses one, but it does not start a connection.
- **Cursor cannot sign in yet.** It uses an API key, which carries the whole workspace.
- **Browser based clients are refused.** Clients that run as a process or on a server are not affected.
- **No arbitrary DNS writes.** If you need to write records you supply, use the REST API or your provider's own.
- **The server source is not in this repository.** This is the manifest and the contract; the server is hosted.

## Security

No credential belongs in this repository, and none is here. Prefer a delegated agent token (scoped, revocable)
or an application scoped JWT over a workspace wide `cd_live_` key for anything an agent touches. Report a
vulnerability as described under Support, never in a public issue.

## Pricing and coverage

CustomDomain™ plans start at $99 a month. No plan has a free trial, and Sandbox stays free for testing. See [customdomain.ai/pricing](https://customdomain.ai/pricing) for the plans and what each includes.

## Related

- [customdomain-sdk](https://github.com/CUSTOM-DOMAIN-APP/customdomain-sdk): the official JS/TS client, `customdomain-js` and `@customdomain/react`
- [awesome-custom-domains](https://github.com/CUSTOM-DOMAIN-APP/awesome-custom-domains): the map of the whole space, including the alternatives
- [docs](https://github.com/CUSTOM-DOMAIN-APP/docs): source of [docs.customdomain.ai](https://docs.customdomain.ai/docs)

## Contributing

Issues and pull requests on the documentation and the manifests are welcome here. Changes to tool behavior
happen upstream in the private monorepo: open an issue describing the behavior you need and it will be
routed. Keep `TOOLS.md` and the live tool schemas in agreement; a pull request that changes one without the
other will be asked for the other.

## Support

- **Docs:** [docs.customdomain.ai](https://docs.customdomain.ai/docs)
- **Questions and ideas:** [GitHub Discussions](https://github.com/CUSTOM-DOMAIN-APP/docs/discussions)
- **Bugs and corrections:** [open an issue](https://github.com/CUSTOM-DOMAIN-APP/customdomain-mcp/issues) on this repository
- **Service status:** [status.customdomain.ai](https://status.customdomain.ai)
- **Account and billing:** connect@customdomain.ai
- **Security:** report privately to security@customdomain.ai, never in a public issue. Policy: [app.customdomain.ai/security](https://app.customdomain.ai/security)

## License

[MIT](./LICENSE). CustomDomain™ is a product of EverJust Company.
