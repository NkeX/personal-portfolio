# Data model

[Project overview](../README.md) · [Database setup](SETUP.md#database-and-storage)

The [SQL migrations](../supabase/migrations) define the schema, storage policies and access rules. The [TypeScript database types](../src/lib/supabase/database.types.ts) describe the application contract.

| Record | Purpose | Public behaviour |
| --- | --- | --- |
| `projects` | Slug, summaries, description, category, technologies, cover and gallery | The catalogue shows published projects, newest first. |
| `about_profile` | Professional introduction and areas of work | Only the published profile is displayed. |
| `about_skills` | Technologies grouped by category | Visible entries use their configured order. |
| `work_experience` | Roles, dates and achievements | Published entries use their configured order, then most recent start date. |
| `site_settings` | Site identity and social links | The homepage uses the public settings and link visibility. |
| `portfolio_private.owner` | Supabase Auth UUID for the owner | Used for access checks. |

## Storage and recovery

A project stores a cover key and an ordered gallery of image paths with alternative text. The files live in the private `portfolio-projects` bucket. Reordering the gallery changes the metadata while retaining the image keys.

For a migration, capture a matching database backup and bucket snapshot. On restore, check that the owner UUID still matches Auth, then open a published cover and gallery image. Verify that a draft remains private. See the [deployment checklist](SETUP.md#deployment).
