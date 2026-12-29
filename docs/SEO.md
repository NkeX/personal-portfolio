# Search and sharing

Server-side metadata is generated per locale and page through `publicMetadata`. Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin `https://nkex.win`. Each language version uses its own canonical and links both locales plus English `x-default` via hreflang. Titles and descriptions come from localized route labels and optionally from settings or the project’s localized SEO fields. The About title and description come from the published profile. Home emits WebSite JSON-LD with its name, language and canonical URL. Works lists its projects as an ItemList, About describes the owner as a ProfilePage, and a case page describes the work: VideoGame for games, CreativeWork for the rest. All three add breadcrumbs. Robots metadata allows large image previews.

Open Graph and Twitter share the page title and description. Project detail uses a project cover where available. Other pages use the generated 1200 × 630 PNG at `/opengraph-image.png`. The icons are `/icon.svg`, `/favicon.ico` for services that ignore SVG, and `/apple-icon.png` for the iOS home screen. English Open Graph metadata uses `en_GB`, matching British English translations.

`/sitemap.xml` includes Home, Works, About and published project slugs in both languages, with alternates. Projects also carry their last change and image addresses. If Supabase fails, the core public routes remain. `/robots.txt` references the canonical sitemap; it contains no owner path. The proxy sends noindex for noncanonical hosts and analytics endpoints. Owner routes receive noindex, nofollow and noarchive; direct internal routes and unknown routes return 404. Draft details are absent from discovery and return 404.

## Deployment verification

1. Request both language versions on the canonical HTTPS origin. Inspect the HTML language, canonical, alternates, social image and status using a production response.
2. Fetch the sitemap and robots file; check published and draft slugs and make sure owner routes are absent. Test the social PNG and a project cover directly.
3. On an approved temporary host, check `X-Robots-Tag: noindex` on public HTML and verify the canonical still points at the production origin.
4. After the owner restores public access, verify site control in Google Search Console using the existing account and submit the canonical sitemap. Domain verification may require owner-approved DNS operations. Use Search Console to observe indexing status.

Two files in `public/` belong to search engines and must stay there. `google….html` confirms ownership in Google Search Console, which stops working without it. The `.txt` file holds the public IndexNow key; Yandex and Bing check it when page addresses are sent to them.
