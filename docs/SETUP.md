# Setup and operations

[Back to the project](../README.md)

## Database and storage

Use a separate Supabase project for development. To start a local instance, run Docker and then `npx supabase start` from the repository root. The CLI uses [the project configuration](../supabase/config.toml) and applies the [migrations](../supabase/migrations) on first setup.

For an existing local database, review `npx supabase db push --local --dry-run` before applying pending migrations with `npx supabase db push --local`. Keep the `portfolio-projects` storage bucket private. Upload static JPEG, PNG, WebP or AVIF images up to 5 MiB each.

## Environment

Copy [the template](../.env.example) to `.env.local`. Only variables prefixed with `NEXT_PUBLIC_` belong in the browser bundle. Restart the development server after changes.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API origin without a path. Use HTTPS outside local development. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key for the same project. Never substitute a service key. |
| `NEXT_PUBLIC_SITE_URL` | Canonical site origin, including the scheme. |
| `ADMIN_EMAIL` | Confirmed email of the owner account. |
| `ADMIN_USER_ID` | Supabase Auth UUID of that account. |
| `ADMIN_PATH` | Random segment of 16–64 lowercase letters, digits or hyphens, with no slashes. Invalid or missing settings disable owner routing. |
| `ADMIN_GATE_SECRET` | Independently generated secret with at least 32 characters. |
| `HOME_NAV_LAYOUT` | `rail` restores Home header. Other values use the default centered Home navigation. |
| `ANALYTICS_SECRET` | Independent secret with at least 32 characters. Rotating it changes the visitor hashes and can split a visit or count a visitor twice that day. |
| `ANALYTICS_ORIGINS` | Comma-separated exact HTTP(S) origins permitted for analytics. Defaults to `NEXT_PUBLIC_SITE_URL`. Match scheme, host and port. |
| `ANALYTICS_IP_HEADER` | Trusted client IP header, for example `cf-connecting-ip`. On Netlify use `x-nf-client-connection-ip`. Vercel fallback is `x-vercel-forwarded-for`. Local QA without an IP header uses loopback. |
| `ANALYTICS_COUNTRY_HEADER` | Trusted two-letter country header, for example `cf-ipcountry`. Not needed on Netlify. Vercel fallback is `x-vercel-ip-country`. Unknown values stay unset. |
| `ANALYTICS_ALLOW_LOCAL` | `1` permits loopback origins. Off by default. If a custom IP header is set it must still be present on the test request. |
| `DEEPL_API_KEY` | API Free key ending in `:fx`. Empty disables provider calls. |
| `DEEPL_API_URL` | Defaults to and must equal `https://api-free.deepl.com` if set. |
| `DEEPL_TARGET_LANG` | Defaults to and must equal `EN-GB` if set. |
| `SECURITY_DATABASE_URL` | Server-only PostgreSQL connection URI for the restricted `nkex_runtime` login. |
| `TELEGRAM_BOT_TOKEN` | Server-only token of the bot that tells the owner about inquiries and orders. Create the bot with @BotFather. |
| `TELEGRAM_CHAT_ID` | Numeric id of the owner's Telegram account; @userinfobot shows it. The owner has to press Start in the bot first. |

Use an independent secret of at least 32 characters for each of `ADMIN_GATE_SECRET` and `ANALYTICS_SECRET`. Set the runtime password in a privileged psql session with `\password nkex_runtime`. Use verified TLS for remote connections. Trust analytics headers only when your proxy overwrites them. Leave local analytics disabled in production.

## Owner access

1. Disable public and anonymous sign-ups. Create a confirmed owner account in Supabase Auth.
2. Run `select user_id from portfolio_private.owner;` in the SQL editor. If a row exists, verify that it matches the owner before proceeding.
3. Only for an empty table, replace the placeholder and run `insert into portfolio_private.owner (user_id) values ('<owner-uuid>');`.
4. Set the owner email and UUID in the server environment. Restart the application and open `/<ADMIN_PATH>/login`.
5. Check that the owner can save a draft and that a signed-out visitor cannot see it.

## Deployment

1. Confirm the target database. Back up PostgreSQL and Storage together and record the deployed commit.
2. Review pending migrations and apply them in timestamp order. Check that row-level security is active.
3. Configure the production environment before building. Run the [project checks](../README.md#checks). For self-hosting behind an HTTPS reverse proxy, run `npm run start -- --hostname 127.0.0.1 --port 3000`.
4. Verify the home page, project filters, a published gallery, the profile and owner sign-in and sign-out. Check both languages and review translations after editing a draft.

If deployment fails, restore the previous build when the schema is compatible. For incompatible changes, test the matching database and storage backups in isolation before switching traffic.
