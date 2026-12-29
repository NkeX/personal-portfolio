# Environment reference

Use the checked-in [template](../.env.example). Copy it once to ignored `.env.local`, fill locally and restart after changes. Supply protected variables to the production runtime. Public-prefixed values may enter build artifacts; rebuild after changing them during a release. Never commit a populated file. The optional fixed DeepL overrides are documented below and intentionally omitted from the template.

| Name | Scope and requirement | Format, default and dependencies |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public; required for persistent data and Auth | Bare HTTPS origin; HTTP accepted only on loopback. No credentials, path, query or fragment. Local API URL from CLI status. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public; required with Supabase URL | Matching `sb_publishable_…` key. Legacy JWT anon keys do not pass validation. |
| `NEXT_PUBLIC_SITE_URL` | Public; required for production SEO | Canonical HTTP(S) URL interpreted as an origin. Set `https://nkex.win` in production. Also supplies analytics origin if no dedicated allowlist is configured. |
| `ADMIN_EMAIL` | Server-only; required for login | Valid email of the owner; blank leaves login unavailable. |
| `ADMIN_USER_ID` | Server-only; required for owner access | Supabase Auth UUID matching `portfolio_private.owner.user_id`. |
| `ADMIN_PATH` | Server-only; required for route | Random segment of 16–64 lowercase letters, digits or hyphens, with no slashes. Invalid or missing settings disable owner routing. |
| `ADMIN_GATE_SECRET` | Server-only; required with admin path | Independently generated secret with at least 32 characters. |
| `HOME_NAV_LAYOUT` | Server-only; optional | `rail` restores Home header. Other values use the default centered Home navigation. |
| `ANALYTICS_SECRET` | Server-only; required for collection | Independent secret with at least 32 characters. Rotating it changes the visitor hashes and can split a visit or count a visitor twice that day. |
| `ANALYTICS_ORIGINS` | Server-only; optional override | Comma-separated exact HTTP(S) origins permitted for analytics. Defaults to `NEXT_PUBLIC_SITE_URL`. Match scheme, host and port. |
| `ANALYTICS_IP_HEADER` | Server-only; required for nonlocal collection outside Vercel | Trusted client IP header, for example `cf-connecting-ip`. On Netlify use `x-nf-client-connection-ip`. Vercel fallback is `x-vercel-forwarded-for`. Local QA without an IP header uses loopback. |
| `ANALYTICS_COUNTRY_HEADER` | Server-only; optional | Trusted two-letter country header, for example `cf-ipcountry`. Not needed on Netlify. Vercel fallback is `x-vercel-ip-country`. Unknown values stay unset. |
| `ANALYTICS_ALLOW_LOCAL` | Server-only; local QA only | `1` permits loopback origins. Off by default. If a custom IP header is set it must still be present on the test request. |
| `DEEPL_API_KEY` | Server-only; optional | API Free key ending in `:fx`. Empty disables provider calls. |
| `DEEPL_API_URL` | Server-only; optional | Defaults to and must equal `https://api-free.deepl.com` if set. |
| `DEEPL_TARGET_LANG` | Server-only; optional | Defaults to and must equal `EN-GB` if set. |

`NODE_ENV` is set by Next.js and enables secure owner cookies in production. Platform-provided `VERCEL` controls proxy-header defaults and `VERCEL_ENV=preview` disables analytics writes. These platform flags are not operator requirements on the documented local/Cloudflare setup.

Local API tests pipe `API_URL`, `PUBLISHABLE_KEY` and `SECRET_KEY` from `supabase status -o env` into test processes. They are CLI outputs, not application variables. Do not copy the local maintenance key into the application environment.
SECURITY_DATABASE_URL is a server-only PostgreSQL connection URI for the nkex_runtime login. Provision its password through a privileged local psql session using \password nkex_runtime. Use loopback locally or verified TLS for remote connections.
