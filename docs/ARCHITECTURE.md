# Architecture

The Next.js App Router serves the public portfolio and single-owner console. Server Components fetch public content with the Supabase publishable key. Server Actions validate form data with Zod, authenticate the owner and write through owner-scoped Supabase policies. Route Handlers deliver project media and record visitor events.

| Route | Responsibility |
| --- | --- |
| /ru, /en | Home, portfolio mark, navigation and visible social profiles |
| /ru/works, /en/works | Published projects and URL-based category filtering |
| /ru/works/[slug], /en/works/[slug] | Published project, gallery and metadata |
| /ru/about, /en/about | Published profile, selected technologies and experience |
| Configured owner path | Login and content administration |
| /api/hit | First-party visitor event ingestion |
| /project-media/[...path] | Public media backed by published project references |
| /sitemap.xml, /robots.txt | Search discovery using the canonical origin |

An unprefixed public request negotiates locale from the preference cookie and Accept-Language. A prefixed URL always specifies its own language. The public home reads only the settings projection for site and social information. A project detail request shares its Supabase read across metadata and page rendering. Publishing and unpublishing do not require a rebuild.

The homepage Canvas components render the mark and background network. They use reduced-motion preferences and stop scheduling frames when the page is hidden. Public content and navigation are server-rendered. Set HOME_NAV_LAYOUT=rail to restore the top navigation on the homepage.

The canonical origin supplies localized metadata, hreflang, social cards and the sitemap. The edge-facing host determines whether public responses can be indexed. Share previews use a project cover when available and the site's PNG preview otherwise.
