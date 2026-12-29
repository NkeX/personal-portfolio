# Database operations

PostgreSQL 17 is configured for the local Supabase stack. `public` contains content and reporting RPCs exposed through PostgREST. `portfolio_private` contains the singleton owner and validation functions. `auth` owns accounts, `storage` owns bucket metadata, and the optional `cron` extension can run analytics retention. See [field definitions and relationships](DATA-MODEL.md).

## Migrations

Apply the files under [supabase/migrations](../supabase/migrations) in timestamp order. In a linked checkout, use the explicit local target for local work and confirm the project reference before any remote operation.

| Version | Change |
| --- | --- |
| 20261203000100 | Owner, projects, publication constraints and policies |
| 20261203000200 | Private project bucket and object access policies |
| 20261203000300 | Profile, skills, experience, ordering and content policies |
| 20261203000400 | Settings singleton and public projection |
| 20261204000100 | Schema usage for the service role so validation expressions can resolve |
| 20261204000200 | Analytics data, RPCs and optional pruning job |
| 20261204000300 | Translations, project SEO fields and localized settings projection |
| 20261204000400 | Localized settings fallback for source changes |
| 20261204000500 | Two-hour visits and historical compatibility |
| 20261204000600 | Event UUID uniqueness, corrected breakdowns and expanded browser values |
| 20261228000200 | Manual order of works |
| 20261229000100 | Visitors beside visits, 30-minute visits and days in Tallinn |
| 20261229000200 | Owner networks left out of the statistics, visit identifiers, hourly report and latest visits |
| 20261229000300 | Inquiries and orders, prepared for the form on the new home page |
| 20261229000400 | Owner networks start again from the visitor's real address |

```powershell
npx.cmd supabase@3.5.0 db push --local --dry-run
npx.cmd supabase@3.5.0 db push --local
```

Do not edit applied migrations or reset a data-bearing database to apply changes. See [development](DEVELOPMENT.md) for type generation and [deployment](DEPLOYMENT.md) for release ordering.

## Access and database behavior

| Surface | Effective access |
| --- | --- |
| Projects | Anonymous and signed-in public clients can read published rows. Only the owner can mutate projects. |
| Profile, skills and experience | Public users see published profile and experience, and visible skills attached to a published profile. Owner policies permit the supported edits. |
| Settings | Only the owner can read raw settings and insert or update the singleton. The public RPCs expose name, description and visible social URLs. |
| Project assets | Published, exactly referenced objects are readable through Storage policies. Owner policies permit managed objects and orphan cleanup. |
| Page views | The owner reads rows and report RPCs. The current write RPC is restricted to the server runtime role. Direct client inserts into the table are unavailable. |
| Owner | Maintained through privileged SQL. The authenticated role can execute `portfolio_private.is_owner()`, which compares `auth.uid()` to the singleton. |

The `get_public_site_settings()` and `get_localized_site_settings(p_locale)` RPCs are security-definer projections. The latter overlays an eligible English description while retaining the same URL visibility. Analytics ingestion uses `record_page_view` with an event UUID; the older overloads remain defined with client execution revoked. `analytics_overview`, `analytics_timeline`, `analytics_breakdown` and `analytics_visits` check owner access. `submit_inquiry` stores a message for `nkex_runtime` only, takes up to 30 an hour in total and ignores a repeated id; `pending_inquiries` and `mark_inquiry_notified` serve the Telegram notification. The retention function `purge_old_page_views()` is reserved for maintenance.

The project trigger keeps `updated_at` current and sets or clears `published_at` on status changes. The shared content trigger updates timestamps for About and settings. Indexes support published project ordering, visible skill lookup, experience ordering, analytics time and path scans and visitor hashes. An event UUID has a unique index and remains nullable for old records. SQL checks enforce singleton IDs, date ranges, status consistency, project asset paths and gallery uniqueness.

## Backup and recovery

1. Record the PostgreSQL major version, migration state, backup time, service configuration and Storage bucket inventory. Pause writes for a consistent database and object snapshot.
2. Run a custom-format dump using a trusted database client. For example, with secure connection settings already supplied to the client, run `pg_dump --format=custom --file=portfolio.dump`. Store it in a protected location outside Git.
3. Export Storage object bytes separately using an authorized tool. Keep the original bucket and keys. A PostgreSQL dump includes metadata but does not contain object bytes.
4. Restore to a scratch Supabase stack on the same PostgreSQL major version. Use a sufficiently privileged maintenance role for managed schemas; the local managed-stack restore may require `supabase_admin`. Run `pg_restore --exit-on-error --dbname=<scratch-database> portfolio.dump` against a correctly prepared isolated target. Verify platform-specific roles and extensions first.
5. Restore the matching Storage backup and verify object keys, row counts, owner UUID, draft denial and public images. Retain the original environment until the restore is accepted.

Analytics rows older than 180 days are eligible for pruning. The migration schedules a daily job only where `pg_cron` exists when it is applied. On other installations the operator must arrange privileged retention and verify it periodically.
