# Deployment and operations

## Local development and public operation

Local development runs Next.js on loopback with local Supabase in Docker. The intended public path is an HTTPS Cloudflare Tunnel to the loopback Next.js production process. The canonical origin is `https://nkex.win`. This repository does not provision Cloudflare accounts, DNS, a persistent tunnel or operating-system services. Inspect those settings through the authorized operator environment.

Use [environment settings](ENVIRONMENT.md) for the application and [authentication](AUTH.md) for the owner. Never expose the Supabase API gateway, database, Studio, mail capture or Docker daemon through the public tunnel. Verify service exposure and firewall rules from an independent device on the intended network. If using a hosted Supabase project, configure its HTTPS API origin and enforce the target project’s Auth settings.

The live site runs on Netlify, which builds the `release/v1.0.0` branch on every push. Pushing `main` alone does not deploy. Apply database migrations to the hosted Supabase project before pushing code that needs them.

## Release sequence

1. Confirm the deployment target, build commit and compatible PostgreSQL version. Keep public ingress closed for any incompatible schema transition.
2. Start the intended local or hosted Supabase stack. Take a matching PostgreSQL and Storage snapshot and verify restore readiness using the [database guide](DATABASE.md).
3. Review the migration plan against the exact target. On a local stack use `npx.cmd supabase@3.5.0 db push --local --dry-run` and then remove `--dry-run`. On a linked hosted project first verify the project reference, then review `db push --remote --dry-run` and apply with `--remote` only to that verified target.
4. Build using the production configuration, with Supabase reachable because public pages are prerendered, and start on loopback using `npm run start -- --hostname 127.0.0.1 --port 3000`. Validate the build locally before routing traffic.
5. For persistent operation, use the authorized existing tunnel and preserve the canonical Host when forwarding. Configure analytics trusted headers and exact origin. Complete the [smoke checklist](TESTING.md) and [SEO checks](SEO.md).
6. For a temporary test, obtain permission and run `cloudflared tunnel --url http://127.0.0.1:3000`, optionally pointing to an isolated loopback test process. Add only its exact HTTPS origin to the test process analytics allowlist. Keep the canonical URL unchanged. Check noindex, visit reporting and that the test URL forwards the intended process. Stop the temporary connector after the check.

To stop a local operation, remove ingress first, stop Next.js, then stop local Supabase with `npx.cmd supabase@3.5.0 stop`. The normal stop retains local data. Avoid reset and destructive volume flags during maintenance.

## Recovery and rollback

Before rollback, identify whether the problem is in the edge, Next.js or Supabase. Preserve the running app’s logs and migration status without recording secrets. A prior build can be restarted only if compatible with the database. The latest analytics migration revokes the old ingestion RPC signatures and changes overview fields, so reverting to an old binary alone can break reporting. Prefer a reviewed forward fix for schema issues. If a restore is necessary, restore the matched DB and Storage snapshots in isolation, verify data and ownership, and reconcile writes after the backup before switching traffic.

A tunnel 502 usually warrants checking connector reachability and the configured loopback origin. For redirect loops, verify external HTTPS, forwarded Host and the origin’s response. For public works with missing images, verify publication, exact asset reference and object bytes.
