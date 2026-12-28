# Project media

Images use the private `portfolio-projects` bucket. Keys have the form `projects/<project-uuid>/cover/<file>.webp` or `projects/<project-uuid>/gallery/<file>.webp`. Uploads use a fresh UUID filename. Valid older JPEG, PNG, WebP and AVIF references remain readable.

## Upload pipeline

| Limit or step | Current behavior |
| --- | --- |
| Input | Static JPEG, PNG, WebP or AVIF, nonempty, 5 MiB per file |
| Decode | Sharp checks the detected MIME against the declared type, rejects multiple pages and limits input to 24 megapixels |
| Normalize | Auto-orientation and fit within 2560 × 2560 without enlargement; WebP at quality 85 |
| Output | At most 5 MiB, new object with no overwrite; original file metadata is not carried through |
| Form | Up to 25 MiB of upload files per save; Next.js request limit is 32 MiB including overhead |

During a save, new objects are uploaded before the project revision is written. Existing input keys must belong to the current saved project. Cleanup rereads references before removing old or failed-upload objects. If the write outcome is unknown, reread the editor before retrying. Cleanup is best effort because PostgreSQL and Storage cannot commit as one transaction.

## Delivery and cleanup

`/project-media/[...path]` validates the key, checks published status and matches the exact saved cover or gallery entry. The separate `/<ADMIN_PATH>/asset/[...path]` route requires an owner session. Bucket policies independently enforce published attachment or owner rights. Published images may stay in the browser for a day. The CDN revalidates them after an hour and can serve one stale copy while it does, so an unpublished image can remain reachable by its exact URL for that time. Errors are never cached. Cards and galleries load resized AVIF or WebP copies through the Next.js image endpoint, which accepts only `/project-media/` paths. Owner previews bypass it. For public media, an invalid or unavailable object normally returns 404; an upstream error can return 503. Do not copy direct Storage paths or introduce signed links into the public markup.

The media library checks current references before deleting an orphan and uses a ten-minute grace period for new uploads. Deleting a project first removes the row and then cleans its assets. In an outage, unused media can be retained for later review. Never remove objects by guessing from timestamps or deleting only their rows in the Storage catalog. Pair object exports with [database backups](DATABASE.md).
