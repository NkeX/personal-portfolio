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

## Owner access

1. Disable public and anonymous sign-ups. Create a confirmed owner account in Supabase Auth.
2. Run `select user_id from portfolio_private.owner;` in the SQL editor. If a row exists, verify that it matches the owner before proceeding.
3. Only for an empty table, replace the placeholder and run `insert into portfolio_private.owner (user_id) values ('<owner-uuid>');`.
4. Set the owner email and UUID in the server environment. Restart the application and open `/admin/login`.
5. Check that the owner can save a draft and that a signed-out visitor cannot see it.

## Deployment

1. Confirm the target database. Back up PostgreSQL and Storage together and record the deployed commit.
2. Review pending migrations and apply them in timestamp order. Check that row-level security is active.
3. Configure the production environment before building. Run the [project checks](../README.md#checks). For self-hosting behind an HTTPS reverse proxy, run `npm run start -- --hostname 127.0.0.1 --port 3000`.
4. Verify the home page, project filters, a published gallery, the profile and owner sign-in and sign-out.

If deployment fails, restore the previous build when the schema is compatible. For incompatible changes, test the matching database and storage backups in isolation before switching traffic.
