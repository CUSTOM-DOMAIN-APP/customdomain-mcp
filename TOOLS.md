<!-- Copied from the hosted server's generated tool reference (services/mcp/TOOLS.md in the private monorepo). Do not edit by hand; scripts/check-live-tools.mjs fails when its hosted list differs from the live server. -->

# Tool reference

The 29 tools the hosted CustomDomain™ MCP server lists (server 0.9.0, protocol `2025-11-25`), each with the scope it needs, what kind of call it is and its arguments. The server is at `https://mcp.customdomain.ai/mcp` (streamable HTTP, JSON-RPC 2.0). The same facts are served at `/.well-known/mcp/server-card.json` (the server card) and `/.well-known/agent/mcp.json`.

A read only tool changes nothing. A tool that changes state acts on the workspace. A destructive tool takes a domain offline or spends money, so an agent asks the person first.

| Tool | Scope | Kind |
|---|---|---|
| [`check-connection-status`](#check-connection-status) | `domains:read` | read only |
| [`list-connections`](#list-connections) | `domains:read` | read only |
| [`check-certificate-status`](#check-certificate-status) | `domains:read` | read only |
| [`recheck-connection`](#recheck-connection) | `domains:connect` | changes state, safe to repeat |
| [`diagnose-connection`](#diagnose-connection) | `domains:read` | read only |
| [`get-widget-setup`](#get-widget-setup) | `domains:read` | read only |
| [`list-applications`](#list-applications) | `app:read` | read only |
| [`get-application`](#get-application) | `app:read` | read only |
| [`create-application`](#create-application) | `app:write` | changes state |
| [`update-application`](#update-application) | `app:write` | destructive |
| [`get-connect-target`](#get-connect-target) | `app:read` | read only |
| [`set-connect-target`](#set-connect-target) | `app:write` | destructive |
| [`mint-widget-token`](#mint-widget-token) | `tokens:mint` | changes state |
| [`list-api-keys`](#list-api-keys) | `keys:manage` | read only |
| [`create-api-key`](#create-api-key) | `keys:manage` | changes state |
| [`revoke-api-key`](#revoke-api-key) | `keys:manage` | destructive |
| [`list-webhooks`](#list-webhooks) | `app:read` | read only |
| [`create-webhook`](#create-webhook) | `app:write` | changes state |
| [`update-webhook`](#update-webhook) | `app:write` | destructive |
| [`test-webhook`](#test-webhook) | `app:write` | changes state |
| [`delete-webhook`](#delete-webhook) | `app:write` | destructive |
| [`list-webhook-deliveries`](#list-webhook-deliveries) | `app:read` | read only |
| [`list-members`](#list-members) | `member:read` | read only |
| [`invite-member`](#invite-member) | `member:manage` | changes state |
| [`change-member-role`](#change-member-role) | `member:manage` | destructive |
| [`remove-member`](#remove-member) | `member:manage` | destructive |
| [`read-audit-log`](#read-audit-log) | `audit:read` | read only |
| [`get-usage`](#get-usage) | `stats:read` | read only |
| [`get-analytics`](#get-analytics) | `stats:read` | read only |

## Defined, some off or stdio only

The server defines 48 tools in all. The 19 below are not in the hosted list above: they are off on the hosted server and run only over the stdio transport. Every tool, hosted or not, has its section further down this page.

| Tool | Scope | Kind |
|---|---|---|
| [`search-domain-availability`](#search-domain-availability) | `domains:read` | read only |
| [`generate-domain-suggestions`](#generate-domain-suggestions) | `domains:read` | read only |
| [`create-domain-order`](#create-domain-order) | `domains:purchase` | destructive |
| [`connect-domain`](#connect-domain) | `domains:connect` | destructive |
| [`check-order-status`](#check-order-status) | `domains:read` | read only |
| [`reapply-connection`](#reapply-connection) | `domains:connect` | destructive |
| [`disconnect-domain`](#disconnect-domain) | `domains:disconnect` | destructive |
| [`discover-provider`](#discover-provider) | `domains:read` | read only |
| [`forward-domain`](#forward-domain) | `domains:connect` | destructive |
| [`add-email`](#add-email) | `domains:connect` | destructive |
| [`check-billing-status`](#check-billing-status) | `domains:read` | read only |
| [`list-domain-orders`](#list-domain-orders) | `domains:read` | read only |
| [`check-nameserver-status`](#check-nameserver-status) | `domains:read` | read only |
| [`migrate-nameservers`](#migrate-nameservers) | `domains:connect` | destructive |
| [`rollback-nameservers`](#rollback-nameservers) | `domains:connect` | destructive |
| [`list-provider-accounts`](#list-provider-accounts) | `domains:read` | read only |
| [`find-saved-access`](#find-saved-access) | `domains:read` | read only |
| [`use-saved-access`](#use-saved-access) | `domains:connect` | destructive |
| [`get-billing-notice`](#get-billing-notice) | `stats:read` | read only |

## GitHub Copilot

Add this under MCP configuration in the repository's Copilot settings, and put a CustomDomain™ API key in a Copilot environment secret named `COPILOT_MCP_CUSTOMDOMAIN_API_KEY`. The `tools` list holds the read only tools, so the agent can look but not change anything.

```json
{
  "mcpServers": {
    "customdomain": {
      "type": "http",
      "url": "https://mcp.customdomain.ai/mcp",
      "headers": {
        "Authorization": "Bearer $COPILOT_MCP_CUSTOMDOMAIN_API_KEY"
      },
      "tools": [
        "check-connection-status",
        "list-connections",
        "check-certificate-status",
        "diagnose-connection",
        "get-widget-setup",
        "list-applications",
        "get-application",
        "get-connect-target",
        "list-api-keys",
        "list-webhooks",
        "list-webhook-deliveries",
        "list-members",
        "read-audit-log",
        "get-usage",
        "get-analytics"
      ]
    }
  }
}
```

## search-domain-availability

Check whether a domain is available to register, with real-time price and renewal price. Read-only: nothing is registered.

Scope: `domains:read`. Kind: read only.

Arguments:

- `domain` (string, required): Fully-qualified domain name, e.g. example.com

## generate-domain-suggestions

Generate available-to-register domain suggestions for a set of keywords, each with real-time price and renewal price. Only available domains are returned; the top pick is marked.

Scope: `domains:read`. Kind: read only.

Arguments:

- `keywords` (string, required): Keywords describing the site or business, e.g. "artisan coffee brooklyn".
- `limit` (integer, optional): Maximum suggestions to return (default 5, min 5, max 20).

## create-domain-order

Start a domain registration/purchase through the resolved registrar. This spends the user's money and cannot be undone from here. Requires confirm: the same domain, repeated exactly as the person confirmed the purchase; a confirm that does not match domain orders nothing. Signed in as an agent, the first call orders nothing: it returns a quote and the person is emailed a code; ask them for it, then call again with quote_id and confirm_code. Enterprise/direct registrars return an orderId; sharing registrars return a checkout link and a jobId. The purchase is also authorization-gated on the integrator's side. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:purchase`. Kind: destructive.

Arguments:

- `domain` (string, required): Fully-qualified domain name to register, e.g. example.com
- `confirm` (string, optional): The same domain, repeated exactly as the person confirmed the purchase, e.g. example.com. Case does not matter. A value that does not match domain orders nothing.
- `confirm_code` (string, optional): Signed in as an agent: the code the person received by email. Only the person has it. Leave out on the first call.
- `confirm_domain` (string, optional): The older name of confirm, still taken. Send one of the two.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `quote_id` (string, optional): Signed in as an agent: the quote_id from the first call. Leave out on the first call.

## connect-domain

Attach a domain the user already owns to their app and set it up to serve. Returns the DNS records to add in the records field, a link for the person, a linkKind that says who opens the link, and a jobId, which is the connection id. consoleLink is set when the link is of another kind. The message field says which link was issued; the tool writes no DNS directly. Requires confirm, which repeats the domain the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `domain` (string, required): Fully-qualified domain name, e.g. example.com
- `applicationId` (string, optional): Optional. The application to connect it on. An API key may name any application of its account; an assistant's sign-in and a client credentials sign-in act for their own. Omit to use the signed-in application.
- `confirm` (string, optional): Repeats the domain the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## check-connection-status

Read the live status of a domain connection by its connectionId (jobId is the same id under its older name), and get the DNS records to add in the records field. connected:true is the terminal signal; status is one of pending, propagating, live, failed, and errorCode says why a connection failed. managed:true means CustomDomain™ can repair the domain on its own; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `connectionId` (string, optional): The connection id.
- `jobId` (string, optional): The same id under its older name. Accepts connectionId or jobId, not both.

## check-order-status

Read the live status of a domain order by orderId (enterprise) or jobId (sharing). Exactly one of the two is required.

Scope: `domains:read`. Kind: read only.

Arguments:

- `jobId` (string, optional): The job id of a sharing registrar order.
- `orderId` (string, optional): The order id of an enterprise/direct registration.

## reapply-connection

Re-apply a connection: CustomDomain™ recomputes its DNS records from the stored settings and writes them again through the access it keeps for the domain. That access is the lasting access of a managed connection (managed:true), a DNS zone CustomDomain™ hosts for it (dnsHosting hosted on a connections listing), or a connected provider account that keeps the domain and wrote its records. Self-heals a domain that has drifted or fallen out of live. The records are recomputed server-side; none are supplied by the caller. Answers conflict when none of those holds: the domain is then repaired with a saved key, or by the person adding the records at their DNS provider or signing in again. Requires confirm, which repeats the connection id the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `connectionId` (string, required): The connection id.
- `confirm` (string, optional): Repeats the connection id the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## disconnect-domain

Disconnect a domain: CustomDomain™ reverts its DNS through the access it keeps, then removes that access and the connection. This takes the domain offline and cannot be undone here. Requires confirm: the domain's name, exactly as the person confirmed it; a confirmation that does not name the connection's domain disconnects nothing. Needs the domains:disconnect scope, which is separate from connecting. The revert is computed server-side; no records are supplied by the caller. dryRun: true says what would happen without doing it.

Scope: `domains:disconnect`. Kind: destructive.

Arguments:

- `connectionId` (string, required): The connection id.
- `confirm` (string, optional): The domain being disconnected, exactly as the person confirmed it, e.g. example.com. A confirmation that does not name the connection's domain disconnects nothing.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## discover-provider

Detect where a domain's DNS is hosted and which ways can set it up. Read-only; writes no DNS. Returns rails (per way, whether it can run for this domain), recommendedRail, and advisories: recordConflicts, willFallbackToManual and apexMessage. Also returns registrar and registrationHold when known; a hold means the registration cannot be used until its registrar resolves it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `domain` (string, required): Fully-qualified domain name, e.g. example.com

## forward-domain

Forward (permanent 301 redirect) a domain to a destination URL or host. When the domain's DNS provider supports one-click (Domain Connect) setup, returns a link for the user to authorize at their provider; otherwise returns the DNS records to add in the records field plus a console link with the same guided setup. Either way returns a connectionId. The tool writes no DNS directly. Requires confirm, which repeats the domain, or the connection id when the call names the connection the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `target` (string, required): Destination http(s) URL or host to permanently (301) forward the domain to, e.g. https://shop.example.com. The host is accepted only as a public hostname, not an IP address.
- `confirm` (string, optional): Repeats the domain, or the connection id when the call names the connection the person agreed to change. Without it nothing is changed.
- `connectionId` (string, optional): An existing connection id to attach the forward to. Provide this or domain.
- `domain` (string, optional): Domain to forward, e.g. example.com. Provide this or connectionId.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## add-email

Set up a domain to send and receive email with correct authentication (MX, SPF, DKIM, DMARC) so mail is delivered and not spoofed. Ideal for an email platform onboarding a customer's sending domain. With provider (google, microsoft365, or zoho) the standard MX and SPF are filled in and only the DKIM values your platform generated are needed; otherwise each field is set manually. Uses server-side record templates: settings are supplied, never raw DNS records. Returns the records to add in the records field, a one-click authorize link when the domain's DNS provider supports it (a console link with the same records otherwise), and a connectionId. Requires confirm, which repeats the domain, or the connection id when the call names the connection the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `confirm` (string, optional): Repeats the domain, or the connection id when the call names the connection the person agreed to change. Without it nothing is changed.
- `connectionId` (string, optional): An existing connection id to attach the email setup to. Provide this or domain.
- `dkimSelector` (string, optional): DKIM selector label your mail provider assigned (placed before ._domainkey), a single DNS label with no dots.
- `dkimTarget` (string, optional): Hostname your mail provider hosts the DKIM public key at (the CNAME target).
- `dmarcRua` (string, optional): Email address that DMARC aggregate (rua) reports are sent to, e.g. dmarc@example.com (a mailto: prefix is accepted). One address, with no other DMARC tags.
- `domain` (string, optional): Domain to configure email for, e.g. example.com. Provide this or connectionId.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `mxHost` (string, optional): Mail host that receives inbound mail (the MX target), a public hostname such as mx.example.com, not an IP address. Filled by provider preset for google/zoho; required for microsoft365 (tenant-specific).
- `provider` (string, optional): Optional mailbox-provider preset that auto-fills the well-known MX and SPF. The per-domain dkimSelector and dkimTarget the mail provider gave are still needed. Omitted, every field is set manually. One of `google`, `microsoft365`, `zoho`.
- `spfInclude` (string, optional): SPF include domain for your outbound mail provider (the value placed after include:).

## list-connections

List the domains connected across the account to inventory, monitor, and reconcile a whole portfolio, not just one job. Returns each connection's domain, connectionId, live status, connected flag, setup type, managed flag, and dnsHosting (who runs the domain's DNS: state none, moving, hosted or failed). Optionally filter by status (pending, propagating, live, failed), or by dnsHosting to find the domains CustomDomain™ hosts: hosted, moving, or any. Read-only. A row can be re-applied when it has managed:true, when its dnsHosting is hosted, or when a connected provider account keeps it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `cursor` (string, optional): The nextCursor of the previous page, to read the next one.
- `dnsHosting` (string, optional): Optional filter by who runs the domain's DNS: hosted (served from a zone CustomDomain™ runs), moving (being set up or moved), any (hosted, moving or failed). Omit to list all connections. One of `hosted`, `moving`, `any`.
- `limit` (integer, optional): Rows per page, up to 1000. Omit for the default page.
- `status` (string, optional): Optional lifecycle-state filter; omit to list all connections. One of `pending`, `propagating`, `live`, `failed`.

## check-certificate-status

Read the HTTPS certificate of a connected domain: issuer, expiry, days left, whether renewal is failing and the last error. Certificates renew on their own. attention is empty when nothing needs a person, else failed, renewal_failing, expired or expiring. Read-only; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `connectionId` (string, required): The connection id.

## recheck-connection

Re-run a connection's DNS check now instead of waiting for the next scheduled one: a failed connection re-enters verification, a live one is checked for drift. Returns which records resolve and the new status; the connection's status shows the outcome afterward. Writes no DNS. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: changes state, safe to repeat.

Arguments:

- `connectionId` (string, required): The connection id.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## diagnose-connection

Explain, record by record, what public DNS shows for a connection and what the user still has to do: each record is found, missing or mismatch with what DNS answers today, plus the issues that explain it (a hostname typed in the Name field, a proxy in front, a leftover record). Read-only; never changes the connection; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `connectionId` (string, required): The connection id.

## check-billing-status

Check whether the workspace may connect new domains right now. When it may not, restricted is true, code is billing_required and details say where an owner or admin fixes billing. Also returns the plan and its usage over the quota window (windowMonths). Read-only.

Scope: `domains:read`. Kind: read only.

Arguments: none.

## list-domain-orders

List the domain purchases made through the account, newest first: each order's status, domain, registrar and the checkout link when there is one. Read-only.

Scope: `domains:read`. Kind: read only.

Arguments:

- `limit` (integer, optional): Most orders to return (default 50, at most 200).

## check-nameserver-status

Read the nameserver move of a connection's domain: its state (pending, copying, needs_review, needs_dnssec_off, waiting_ds, setting, propagating, active, failed, rolled_back), the registrar where they change, the old and new nameservers, what the registry lists now, what it waits on and the next step for a person, any differences found before the switch (verifyDiffs), a registry lock to lift first (updateLock), and until when to keep the old DNS (overlapUntil). done is true once it is active, failed or rolled back. Read-only; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `connectionId` (string, required): The connection id.

## migrate-nameservers

Move a connected domain's nameservers to the application's DNS host, so its records are hosted and kept correct from then on; an agent may do it only while the application's DNS hosting is on. The domain's records, mail included, are carried over. Changes who answers for the whole domain. The nameservers change through a connected registrar account (providerAccountId), the person's own secure sign in at the registrar, or by the person at the registrar: the result's nextStep says which. A registrar key is never accepted. While DNS hosting is off every call of this tool is refused (error ns_not_offered), even one that would carry on a move a person started, and nothing is changed. DNS hosting is turned on in the application's settings, or the platform can start the move with its API key. A move back is not refused. A move is finished when the nameserver status reports done. Requires confirm, which repeats the connection id the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `connectionId` (string, required): The connection id.
- `confirm` (string, optional): Repeats the connection id the person agreed to change. Without it nothing is changed.
- `copyReviewed` (boolean, optional): True when the person has reviewed the copied records and agreed to them (state needs_review: they were read from public DNS, so one may be missing; copyWarnings says what to check).
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `nameservers` (array, optional): For target custom, with the platform's own credential only: 2 to 13 nameserver host names.
- `path` (string, optional): Optional. How the nameservers change: api (a connected registrar account), agent (the person signs in to their registrar through a secure sign in) or manual (the person sets them). Omit to let the server choose. One of `api`, `agent`, `manual`.
- `providerAccountId` (string, optional): Optional. A connected registrar account of the workspace whose API changes nameservers.
- `target` (string, optional): Optional, and only with the platform's own credential (an API key or the application's client credentials): an assistant's sign-in is refused. managed: CustomDomain™ hosts the zone. custom: the platform's own nameservers (send nameservers). Omit to use the application's setting. One of `managed`, `custom`.
- `zoneReady` (boolean, optional): For target custom: the platform's nameservers now serve the domain's zone.

## rollback-nameservers

Move a domain's nameservers back: to the ones it had before the move (target previous), or to its registrar's own DNS (target registrar_default). Without a target it goes to the old nameservers while they still answer for the domain, else to the registrar's DNS (rollbackDefault says which). With a connected registrar account it happens now; otherwise nextStep says what the person sets or chooses at the registrar. Changes who answers for the whole domain. Requires confirm, which repeats the connection id the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `connectionId` (string, required): The connection id.
- `confirm` (string, optional): Repeats the connection id the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `target` (string, optional): Optional. previous: the old nameservers (refused once they no longer answer for the domain). registrar_default: the registrar's own DNS. Omit for rollbackDefault. One of `previous`, `registrar_default`.

## list-provider-accounts

List the provider accounts (saved keys at a DNS host or registrar) the workspace has connected: each one's accountId, provider, label, how it was made (api_key or secure_sign_in), whether it is kept (continuous) or used once, the domains it covers, its status and the domains linked to it. The accountId is the id a saved account is referred to by (providerAccountId, accountId). With domain it keeps the accounts that may act for that domain, best first, and savedAccess says for each whether its access already holds the domain. Never returns a key. Keys your customers made at their own sign in are left out (endUserKeys counts them). An assistant's sign-in sees only the keys that serve its own application. Read-only; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:read`. Kind: read only.

Arguments:

- `applicationId` (string, optional): Optional, and only with domain: the application to ask for. An API key may name any application of its account; an assistant's sign-in is bound to its own application and may only repeat it.
- `domain` (string, optional): Optional. Keep the accounts that may act for this domain, best first.
- `provider` (string, optional): Optional. Keep one provider's accounts, by provider id, e.g. godaddy.

## find-saved-access

Find the saved keys that may write a connected domain's DNS records, best first: each one's accountId, provider, label, how it was made, and ready (its access already holds the domain's zone) or not ready (a read with the key showed it reaches the zone, and using it adds the zone to its access). An empty list means none may act for this domain. Never returns a key, and never one a customer made at their own sign in. Read-only.

Scope: `domains:read`. Kind: read only.

Arguments:

- `connectionId` (string, required): The connection id.
- `provider` (string, optional): Optional. Ask about another provider than the one detected for the domain, by provider id, e.g. godaddy.

## use-saved-access

Write a connected domain's DNS records with a saved key and link the key to the domain, so later repairs and the removal use it. This changes the domain's live DNS through the person's own account at their provider. An accountId that was not listed as able to act for the same connection is refused (saved_access_not_usable). The records are the ones the connection already holds; none are supplied by the caller. A key that is not ready adds the domain's zone to its access once the records are written. A write that fails links nothing and leaves the key's access as it was, but the provider may have changed some of the domain's records before it failed (saved_access_write_failed, with the provider's words). The connection's status afterward shows the outcome. Requires confirm, which repeats the connection id the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `domains:connect`. Kind: destructive.

Arguments:

- `connectionId` (string, required): The connection id.
- `accountId` (string, required): The saved key to write with: an accountId listed as able to act for this connection.
- `confirm` (string, optional): Repeats the connection id the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## get-widget-setup

Get what a developer needs to embed the CustomDomain™ widget (customdomain-js) in their own product so their users connect their own domains: the npm package and install command, the server step that gets a widget token for the browser, the browser snippet that opens the connect modal, the React variant, and the docs links. For a developer who wants to add domain connection to their own product, install or embed the widget, or wire up widget tokens. Read-only: it changes nothing and never returns a key or secret. With applicationId that id is written into the snippets; without it the first application of the workspace is used when it can be read (needs the app:read scope), and otherwise the snippets carry a placeholder and the application ID is on the Install tab of the console's Widget page.

Scope: `domains:read`. Kind: read only.

Arguments:

- `applicationId` (string, optional): Optional. The public application ID to write into the snippets, for example app_123, as the console's Widget page shows it. Omit it to use the workspace's first application, or the docs' placeholder when the applications cannot be read.

## list-applications

List the workspace's applications: id, name, environment, sandbox, connect target, DNS hosting setting and creation time. The application id is what the widget, widget tokens, API keys and webhooks are scoped to. Read-only.

Scope: `app:read`. Kind: read only.

Arguments:

- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read the next one.
- `limit` (integer, optional): Optional. Rows per page, 1 to 200. Left out, every application comes back. With a cursor and no limit, 50.

## get-application

Get one application of the workspace by id: name, environment, sandbox, connect target, DNS hosting setting and whether end users may save a provider key. Read-only.

Scope: `app:read`. Kind: read only.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.

## create-application

Create an application in the workspace, the unit a product embeds the widget with. Without confirm (the application's name) nothing is created and the result shows the application it would create. With it, the result carries the new application. Its client secret, used server side to mint widget tokens, is in the result once for an API key caller; an assistant's sign-in gets a console link in its place. A sandbox application connects only test domains. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: changes state.

Arguments:

- `name` (string, required): The application's name, for example the product's name.
- `confirm` (string, optional): Repeats the application's name the person confirmed. Left out, nothing is created and the result shows what would be.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `environment` (string, optional): Optional. production, staging or development. One of `production`, `staging`, `development`.
- `sandbox` (boolean, optional): Optional. true makes a sandbox application that connects only test domains.

## update-application

Change an application's settings: its name, its DNS hosting offer (off, offer or prefer, and the target DNS host), and whether end users may save a provider key for later. It changes what every end user of the application is offered. Without confirm (the application's id) nothing is changed and the result shows the settings it would change. Fields left out keep their value. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: destructive.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `confirm` (string, optional): Repeats the application's id the person confirmed. Left out, nothing is changed and the result shows what would be.
- `dnsHostingMode` (string, optional): Optional. off, offer (end users may move their nameservers to the DNS host) or prefer (the move is the suggested way). One of `off`, `offer`, `prefer`.
- `dnsHostingTarget` (string, optional): Optional. The DNS host nameservers move to, as the console's application settings name it.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `endUserSavedAccess` (boolean, optional): Optional. true lets end users save a provider key so later changes need no new sign in.
- `name` (string, optional): Optional. The new name.

## get-connect-target

Read where an application's connected domains point: CustomDomain™'s own servers (mode edge) or the integrator's own servers (mode custom, with a CNAME target and apex IPv4 addresses), and how many existing domains a change would move. Read-only.

Scope: `app:read`. Kind: read only.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.

## set-connect-target

Point an application's domains at the integrator's own servers (a CNAME target, plus IPv4 addresses for root domains) or back at CustomDomain™'s own servers (an empty cnameTarget). It re-points live domains, so traffic for every connected domain of the application can move. confirm repeats the application id. Signed in as an agent, the call can ask for a code: nothing is changed, the person who approved the agent is emailed a code, and you call again with it as confirm_code. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: destructive.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `cnameTarget` (string, required): The hostname domains point at, for example domains.example.com, or an empty string for CustomDomain™'s own servers.
- `apexIpv4` (array, optional): Optional. IPv4 addresses for root domains at DNS providers with no ALIAS style record.
- `confirm` (string, optional): Repeats the application's id the person confirmed; anything else changes nothing.
- `confirm_code` (string, optional): Optional. The code emailed to the person who approved this agent. Signed in as an agent, a call without it changes nothing: the person is emailed a code, and you call again with it as confirm_code. The person reads it from that email.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## mint-widget-token

Mint a short lived widget token (15 minutes) that opens the connect flow for one application, optionally bound to one hostname and one end user. Without confirm (the application's id) nothing is minted and the result shows the token it would mint. With it, the token is in this result only, for an API key caller. It is a bearer credential for one end user's browser. An assistant's sign-in mints nothing and gets a console link where a person tries the widget. A product mints its own on its server. dryRun: true says what would happen without doing it.

Scope: `tokens:mint`. Kind: changes state.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `confirm` (string, optional): Repeats the application's id the person confirmed. Left out, nothing is created and the result shows what would be.
- `domain` (string, optional): Optional. Binds the token to this hostname.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `endUserEmail` (string, optional): Optional. The end user's email address, kept server side and never put in the token.
- `endUserRef` (string, optional): Optional. The product's own id for the end user, up to 256 characters.

## list-api-keys

List an application's API keys: id, name, prefix, environment, scopes, whether it is the default key, when it was last used, and whether it was revoked. The secret is never listed. Read-only, but it needs the key management scope because it names every key.

Scope: `keys:manage`. Kind: read only.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read the next one.
- `limit` (integer, optional): Optional. Rows per page, 1 to 200. Left out, every key comes back. With a cursor and no limit, 50.

## create-api-key

Create an API key for an application. Without confirm (the application's id) nothing is created and the result shows the key it would create. With it, the key's secret is in the result, shown this once, for an API key caller. An assistant's sign-in creates nothing and gets a console link where a person creates the key and sees its secret. The key holds only the scopes asked for, by default app:read and tokens:mint. It expires within 90 days (expiresAt in the result); replace it before then. dryRun: true says what would happen without doing it.

Scope: `keys:manage`. Kind: changes state.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `confirm` (string, optional): Repeats the application's id the person confirmed. Left out, nothing is created and the result shows what would be.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `environment` (string, optional): Optional. The key's environment. One of `production`, `staging`, `development`.
- `expires_at` (string, optional): Optional. When the key stops working, an RFC 3339 time. At most 90 days from now, which is also the default.
- `idempotencyKey` (string, optional): Optional. A key of your own choosing for this one create: 1 to 255 letters, digits or symbols, no spaces. A repeat with the same key and the same arguments answers the first result and creates nothing new; the same key with other arguments is refused. It is honored where the workspace has idempotency keys switched on; where they are off it is ignored and a repeat creates again. The first result of a key create carries the secret; a repeat's answer names the same key with no secret, because the secret is shown once and not kept.
- `scopes` (array, optional): Optional. The permissions the key holds, each one the signed-in member holds. Left out, the key holds app:read and tokens:mint only.

## revoke-api-key

Revoke an API key. Every request that uses it fails from then on, so a server still holding it stops working. confirm repeats the key's id. Signed in as an agent, the call can ask for a code: nothing is changed, the person who approved the agent is emailed a code, and you call again with it as confirm_code. dryRun: true says what would happen without doing it.

Scope: `keys:manage`. Kind: destructive.

Arguments:

- `applicationId` (string, required): The application's id, for example app_123.
- `keyId` (string, required): The key's id.
- `confirm` (string, optional): Repeats the key's id the person confirmed; anything else changes nothing.
- `confirm_code` (string, optional): Optional. The code emailed to the person who approved this agent. Signed in as an agent, a call without it changes nothing: the person is emailed a code, and you call again with it as confirm_code. The person reads it from that email.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## list-webhooks

List the workspace's webhook endpoints: id, application, URL, subscribed events and creation time. Signing secrets are never listed. Read-only.

Scope: `app:read`. Kind: read only.

Arguments:

- `applicationId` (string, optional): Optional. Only this application's endpoints.
- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read the next one.
- `limit` (integer, optional): Optional. Rows per page, 1 to 200. Left out, every endpoint comes back. With a cursor and no limit, 50.

## create-webhook

Register a webhook endpoint (an https URL) for domain events on an application: the one named by applicationId, or the sign-in's own application when it is left out. From then on that URL receives the events of every domain of the application. Without confirm (the URL) nothing is registered and the result shows the endpoint it would register. With it, the signing secret, which the endpoint verifies signatures with, is in the result once for an API key caller; an assistant's sign-in gets a console link in its place. With no events the endpoint gets every event. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: changes state.

Arguments:

- `url` (string, required): The https URL that receives the events.
- `applicationId` (string, optional): Optional. The application the endpoint belongs to, for example app_123; one of this workspace's applications. Left out, the sign-in's own application.
- `confirm` (string, optional): Repeats the URL the person confirmed. Left out, nothing is created and the result shows what would be.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `events` (array, optional): Optional. Event types to send, for example connection.live; empty means all.
- `idempotencyKey` (string, optional): Optional. A key of your own choosing for this one create: 1 to 255 letters, digits or symbols, no spaces. A repeat with the same key and the same arguments answers the first result and creates nothing new; the same key with other arguments is refused. It is honored where the workspace has idempotency keys switched on; where they are off it is ignored and a repeat creates again.

## update-webhook

Change a webhook endpoint's URL, its events, or both, without a new endpoint or a new signing secret. Fields left out keep their value; an empty events list means every event. It changes where events are sent. confirm repeats the endpoint's id. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: destructive.

Arguments:

- `webhookId` (string, required): The webhook endpoint's id.
- `confirm` (string, optional): Repeats the webhook endpoint's id the person confirmed; anything else changes nothing.
- `dryRun` (boolean, optional): true says what would happen without doing it.
- `events` (array, optional): Optional. The event types to send, for example connection.live; an empty list means all.
- `url` (string, optional): Optional. The new https URL that receives the events.

## test-webhook

Send a signed test event to a webhook endpoint now and report the delivery: the HTTP status the endpoint answered, whether it counted as delivered, and any error. Requires confirm, which repeats the webhook endpoint's id the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `app:write`. Kind: changes state.

Arguments:

- `webhookId` (string, required): The webhook endpoint's id.
- `confirm` (string, optional): Repeats the webhook endpoint's id the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## delete-webhook

Delete a webhook endpoint; it receives no more events. confirm repeats the endpoint's id. dryRun: true says what would happen without doing it.

Scope: `app:write`. Kind: destructive.

Arguments:

- `webhookId` (string, required): The webhook endpoint's id.
- `confirm` (string, optional): Repeats the webhook endpoint's id the person confirmed; anything else changes nothing.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## list-webhook-deliveries

List recent webhook delivery attempts, newest first: event type, domain, endpoint URL, attempts, the status code the endpoint answered, whether it was delivered and the error. Useful to see why an endpoint is not receiving events. Read-only; text read from DNS or worded by another party is returned under untrustedObserved.

Scope: `app:read`. Kind: read only.

Arguments:

- `applicationId` (string, optional): Optional. Only this application's deliveries.
- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read the next one.
- `eventType` (string, optional): Optional. Only this event type, for example connection.live.
- `limit` (integer, optional): Optional. Rows per page, 1 to 200. Left out, the newest 100 come back. With a cursor and no limit, 50.

## list-members

List the workspace's members and open invitations: id, email, role (owner, admin, member or viewer), status (active, pending or expired), who invited them and when an invitation expires. Read-only.

Scope: `member:read`. Kind: read only.

Arguments:

- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read the next one.
- `limit` (integer, optional): Optional. Rows per page, 1 to 200. Left out, every member comes back. With a cursor and no limit, 50.

## invite-member

Invite a person to the workspace by email with a role of admin, member or viewer. CustomDomain™ emails them an invitation that expires; an owner is made by a person in the console. Requires confirm, which repeats the person's email address the person agreed to change; without it nothing is changed. dryRun: true says what would happen without doing it.

Scope: `member:manage`. Kind: changes state.

Arguments:

- `email` (string, required): The person's email address.
- `role` (string, required): admin, member or viewer. One of `admin`, `member`, `viewer`.
- `confirm` (string, optional): Repeats the person's email address the person agreed to change. Without it nothing is changed.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## change-member-role

Change a member's role to admin, member or viewer. A lower role takes rights away from the person at once. An owner's role, and making an owner, stay with a person in the console. confirm repeats the member's id. Signed in as an agent, the call can ask for a code: nothing is changed, the person who approved the agent is emailed a code, and you call again with it as confirm_code. dryRun: true says what would happen without doing it.

Scope: `member:manage`. Kind: destructive.

Arguments:

- `memberId` (string, required): The member's id.
- `role` (string, required): admin, member or viewer. One of `admin`, `member`, `viewer`.
- `confirm` (string, optional): Repeats the member's id the person confirmed; anything else changes nothing.
- `confirm_code` (string, optional): Optional. The code emailed to the person who approved this agent. Signed in as an agent, a call without it changes nothing: the person is emailed a code, and you call again with it as confirm_code. The person reads it from that email.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## remove-member

Remove a member from the workspace, or withdraw an open invitation. The person loses access to the console at once. confirm repeats the member's id. Signed in as an agent, the call can ask for a code: nothing is changed, the person who approved the agent is emailed a code, and you call again with it as confirm_code. dryRun: true says what would happen without doing it.

Scope: `member:manage`. Kind: destructive.

Arguments:

- `memberId` (string, required): The member's id.
- `confirm` (string, optional): Repeats the member's id the person confirmed; anything else changes nothing.
- `confirm_code` (string, optional): Optional. The code emailed to the person who approved this agent. Signed in as an agent, a call without it changes nothing: the person is emailed a code, and you call again with it as confirm_code. The person reads it from that email.
- `dryRun` (boolean, optional): true says what would happen without doing it.

## read-audit-log

Read the workspace's audit log, newest first: who did what to which target and when. An assistant's actions show as agent:<sign-in id>. Filter by action, or by an action prefix such as member. to see one area. Read-only.

Scope: `audit:read`. Kind: read only.

Arguments:

- `action` (string, optional): Optional. An action, or an action prefix ending in a dot, for example apikey. or member.invited.
- `cursor` (string, optional): Optional. The nextCursor of the previous page, to read older events.
- `limit` (integer, optional): Optional. Events per page, 1 to 200 (default 50, or 200 when action is given).

## get-usage

Read the workspace's plan usage for a billing period: the plan, the domains used against the quota, what remains, whether the quota is enforced and the billing state. Read-only.

Scope: `stats:read`. Kind: read only.

Arguments:

- `period` (string, optional): Optional. The period as YYYY-MM; the current period by default.

## get-analytics

Read how customers' domains are doing over the last days: how many connection attempts started and finished, how many connections are live, pending or failed, the live rate, the median time to go live, and a count for each day. Covers the whole workspace, or one application when applicationId is given. Read-only.

Scope: `stats:read`. Kind: read only.

Arguments:

- `applicationId` (string, optional): Optional. Only this application, for example app_123.
- `days` (integer, optional): Optional. How many days back, 1 to 180 (default 30).

## get-billing-notice

Read the workspace's billing standing as the console shows it: the plan, days left in a grace period, whether payment failed or setup is required, and whether the caller may manage billing. Plan, checkout and payment changes are made by a person on the console's billing page, whose link is in the result. Read-only.

Scope: `stats:read`. Kind: read only.

Arguments: none.
