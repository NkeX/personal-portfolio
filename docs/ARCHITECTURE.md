# Architecture

Next.js owns HTML rendering, route selection and the backend-for-frontend. Supabase owns persistent data, credentials and object storage. The application uses a publishable key for public reads and an owner JWT for protected work. This division makes database authorization apply to both the server integration and direct Supabase clients.

```mermaid
flowchart LR
    Browser --> Edge["HTTPS edge"]
    Edge --> Next["Next.js proxy and App Router"]
    Next --> Public["Public Server Components"]
    Next --> Owner["Owner pages and Server Actions"]
    Next --> Handlers["Media and analytics handlers"]
    Public --> DB["Supabase PostgreSQL and RLS"]
    Owner --> Auth["Supabase Auth"]
    Owner --> DB
    Owner --> Storage["Private Supabase Storage"]
    Owner --> DeepL["DeepL API Free"]
    Handlers --> DB
    Handlers --> Storage
```

| Layer | Responsibility |
| --- | --- |
| Proxy | Locale negotiation, request-local locale headers, internal owner gate, index policy and localized route rejection. |
| Server Components | Read repositories, render data and metadata, and keep server credentials and source queries outside the client bundle. |
| Client Components | Canvas effects, interactive forms, navigation effects, gallery interactions and committed page-view events. |
| Server Actions | Authenticate, validate with Zod, perform revision-aware writes, translate changed text and clean media when appropriate. |
| Route Handlers | Deliver public and owner-only media, accept analytics events and generate the default preview PNG. |
| Database and Storage | Publication and ownership policies, constraints, indexes, projections and report RPCs. |

| Route | Behavior |
| --- | --- |
| `/{ru,en}` | Home, portfolio mark, navigation and visible social profiles |
| `/{ru,en}/works` | Published catalog; a `category` query parameter carries the filter |
| `/{ru,en}/works/[slug]` | Published project, gallery and detail metadata |
| `/{ru,en}/about` | Profile, visible skills and published timeline |
| `/<ADMIN_PATH>` and child routes | Owner console; internal implementation under `app/admin` |
| `/api/hit` | First-party event ingestion |
| `/project-media/[...path]` | Published referenced media |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image.png`, `/icon.svg` | Discovery and presentation |

```mermaid
sequenceDiagram
    participant Owner
    participant Action as Server Action
    participant DB as Supabase
    participant T as DeepL API Free
    Owner->>Action: Submit fields and revision
    Action->>DB: Verify owner and save source
    opt Changed translatable text
        Action->>T: Batch changed text
        T-->>Action: English translation
        Action->>DB: Save if revision still matches
    end
    Action-->>Owner: Return mutation result
```

Supabase requests use an 8-second deadline and refused redirects. Owner and media reads use `no-store`. React request memoization shares compatible reads such as project detail data between rendering and metadata.

Public pages, published case pages included, are prerendered during the build. They refresh in the background at most once an hour, Home every five minutes. Each owner save calls `refreshPublicSite`, which expires them at once. Edits made directly in the database, or through another deployment, appear after that window. The works list always contains every project, and the category filter runs in the browser.

Media is normalized on upload. See [delivery](MEDIA.md#delivery-and-cleanup) for how long published images stay cached. Canvas effects observe reduced motion and page visibility. For the physical layout of these layers, see [project structure](PROJECT-STRUCTURE.md).
