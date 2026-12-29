# Security model

## Boundaries and enforcement

Public requests have anonymous Supabase access to published content and projected settings. The owner console combines the [signed route gate and Supabase Auth](AUTH.md) with RLS. Authentication and authorization remain independent of URL knowledge. The public media handler and Storage policy both check publication and exact object references. Published images are then cached for a [limited time](MEDIA.md#delivery-and-cleanup). Owner-only media uses a separate handler.

Render text using React’s escaping. Server Actions validate through Zod and shared validators, require the owner and check the request origin for mutations. The origin helper prefers the first `X-Forwarded-Host` value when present; the edge must set or strip untrusted forwarding headers. Keep the Next.js origin on loopback. Next.js applies 32 MiB limits to proxied bodies and Server Actions; the [media pipeline](MEDIA.md) imposes narrower constraints.

Responses apply `nosniff`, `X-Frame-Options: DENY` and a referrer policy. Owner responses request no indexing and use `no-referrer` and `private, no-store`. The repo does not define a site-wide CSP. HTTPS termination and additional edge policy belong to the operator.

## Secrets, privacy and logging

Store owner identifiers, HMAC secrets and provider credentials only in protected server configuration. The application uses a publishable key and does not require a service-role key. Use elevated Supabase credentials only in isolated maintenance tools. Preserve the environment template without values and keep backups outside Git. Redact route segments and tokens from logs, including proxy logs which are outside Next.js logging rules.

[Analytics](ANALYTICS.md) stores truncated daily keyed hashes of the IP and user agent, coarse user-agent categories and optional country and source host. It respects DNT and GPC, sets no cookie for visitors, keeps a keyed hash of the owner's networks for 90 days, and omits raw IP, raw User-Agent and full referrer URLs. The language preference cookie is separate. [DeepL](LOCALIZATION.md) receives selected source text when the owner edits or backfills it. Confirm content can be sent to a third party before processing confidential text.

Database URL constraints enforce scheme and basic shape. The console validates complete URLs and rejects embedded credentials. For social links, the public reader also rejects credentials. Privileged SQL imports should use the same validation rules.

## Known operating limits

- Analytics writes require the dedicated nkex_runtime PostgreSQL login. The public roles cannot execute the ingestion function. Dynamic project paths are accepted only for published slugs.
- Inquiries are stored before anything is sent. The Telegram message is plain text, so nothing a visitor writes is read as formatting, and it goes only to `TELEGRAM_CHAT_ID`. The token stays on the server and is never logged.
- Login limiting is process-local and shared across visitors to that process. An edge-based rate policy can supplement it where operated.
- Trust client-IP and country headers only when trusted ingress overwrites them. A direct client capable of reaching Next.js can otherwise supply them.
- Local Docker may publish PostgreSQL, Kong, mail and Studio ports on all interfaces. Verify real reachability from a second device and restrict access through trusted local network controls before opening public ingress. Never tunnel these service ports.
- A temporary Quick Tunnel URL is public while it runs. Use an isolated origin, disable owner routing if it is outside the check, and stop the process after verification. See [deployment](DEPLOYMENT.md).
