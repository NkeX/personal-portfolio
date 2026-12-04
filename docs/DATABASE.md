# Database and media

Start the local stack with `npx supabase@3.5.0 start` and inspect its services with `npx supabase@3.5.0 status`. Store the loopback API URL and publishable key in .env.local. Apply versioned changes to an existing local database with `npx supabase@3.5.0 db push`. Keep migrations, their order and the schema types in version control.

## Configure the owner

Create the owner manually in Supabase Authentication with public sign-up disabled. Copy the existing owner's UUID and verify the single row in portfolio_private.owner. On a new installation with an empty owner table, run this statement in the Supabase SQL Editor.

```sql
insert into portfolio_private.owner (user_id) values ('<owner UUID>');
```

Set ADMIN_EMAIL and ADMIN_USER_ID to the same account. Preserve the existing UUID to retain access during account maintenance.

## Stored data

- projects references a cover and an ordered gallery in the private portfolio-projects bucket.
- about_profile, about_skills and work_experience store profile and timeline content.
- site_settings is a singleton with ID 1. Its public RPCs expose the site name, description and visible profile URLs.
- page_views stores deduplicated analytics events. Owner-only aggregations serve the console.
- Translation records are JSON attached to their source rows. Their access follows the underlying row policies.

The media pipeline validates file signature, size and image type before converting supported uploads to WebP. The storage limit is 5 MiB. Draft and unattached objects stay private. The public route serves active references from published projects. Keep the database and storage object backups together.

## Back up and restore

Before migrating an existing environment, take a complete custom-format PostgreSQL dump from a trusted local shell and separately export the Storage objects. Record the PostgreSQL major version and migration level alongside both archives. Secure the files because they can contain credentials, user data and analytics. Keep backup and environment files outside tracked paths.

Restore to an isolated stack of the same PostgreSQL major version using a maintenance role with access to the Supabase-managed schemas. Restore storage bytes separately, then check owner UUID, row counts, media references, public visibility and owner-only reads. A database restore alone cannot recover object contents. Test the restore before using it as a rollback option.
