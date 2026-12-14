# CustomDomain™ for Codex and ChatGPT

The OpenAI packaging of the CustomDomain™ connector. It adds the hosted server and skills that teach the
agent the order of calls.

## What it does

- Set up applications, where customer domains point, and the embedded widget.
- Check whether a connection is live and its certificate is valid, and diagnose one that is not.

Plans and billing are handled in the CustomDomain™ console at https://app.customdomain.ai, not here. Plans start at $99 a month with no free trial: see https://customdomain.ai/pricing.

## Install in Codex

```
codex plugin marketplace add CUSTOM-DOMAIN-APP/customdomain-mcp
```

Then install `customdomain` from the marketplace and sign in when asked.

## Layout

| Path | Purpose |
|---|---|
| `.codex-plugin/plugin.json` | The manifest and the listing fields (`interface`) |
| `.mcp.json` | The remote server; sign in is OAuth with no secrets and no headers |
| `skills/` | Generated from `skills/` at the repository root (do not edit): `get-started`, `connect-a-domain`, `fix-a-domain`, `integrate-widget`, `setup-webhooks`, `go-live-checklist`, `debug-failed-connection` |
| `assets/` | Logo and composer icon |

Support: https://customdomain.ai/contactus · Privacy: https://app.customdomain.ai/privacy · Terms: https://app.customdomain.ai/terms
