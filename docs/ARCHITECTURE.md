# How the portfolio works

[Project overview](../README.md) · [Data model](DATA-MODEL.md) · [Publishing guide](ADMIN.md)

## Reading a project

A visitor opens `/works`. The [project repository](../src/lib/projects/repository.ts) selects published rows, sorts them by publication date and uses the project ID to break ties. The category filter narrows the gallery. The detail page uses the slug and publication status together, so knowing the slug of a draft does not grant access.

```mermaid
flowchart LR
    V[Visitor] --> P[Public pages]
    P --> Q[Published records]
    Q --> D[(PostgreSQL)]
    V --> M[Media handler]
    M --> D
    M --> S[Private Storage]
    O[Owner] --> C[Dashboard]
    C --> A[Supabase Auth]
    C --> D
    C --> S
```

## From file selection to a public image

1. The dashboard accepts a cover and an ordered gallery. The [upload helper](../src/lib/admin/project-storage.ts) validates the file and uses Sharp to produce WebP images. It fits each image inside 2560 × 2560 pixels without enlarging the source.
2. Storage holds the image bytes under a project-specific key. PostgreSQL holds that key and the gallery metadata.
3. The [public media handler](../src/app/project-media) checks the project status and the current cover or gallery reference. A missing record or an unlinked image returns 404. A database error is handled separately.
4. The dashboard has a separate [owner media route](../src/app/admin/asset) so an editor can review a draft before publication.

## Editing content

The [owner check](../src/lib/admin/auth.ts) ties the signed-in Supabase user to the configured account. The database also enforces row-level security. The [owner setup](SETUP.md#owner-access) describes how to align those identities.

Public page components read the [profile](../src/lib/about/repository.ts) and [site settings](../src/lib/site/settings.ts) separately. This lets the owner change the homepage links without editing project records.
