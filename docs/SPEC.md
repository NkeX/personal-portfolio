# Product specification

NkeX presents a single developer’s portfolio and professional profile. Its public surface is available in Russian and English. Its owner console uses Russian UI copy and accepts source content, with an English translation workflow.

| Actor | Supported workflows |
| --- | --- |
| Visitor | Open a locale explicitly or negotiate it at an unprefixed route, browse published work, filter by category, open project details and images, read About, and visit enabled social profiles. |
| Owner | Sign in with an existing Supabase account, manage projects and media, preview drafts, control publication, update About and settings, review translations, and read visit reports. |
| Operator | Apply migrations, configure environment and trusted HTTP ingress, back up PostgreSQL and Storage, and verify a release before opening public access. |

Public content is server-rendered, and core navigation uses links. Keyboard focus, image descriptions, semantic headings, responsive layouts and reduced motion are expected. Visit collection depends on client JavaScript and honors browser privacy signals. Reports estimate visits by public IP over a fixed two-hour window.

Draft entries and unattached media are private. Publication and edits take effect on subsequent requests without rebuilding. The portfolio supports one owner, with no visitor accounts, registration or delegated roles. Source content can remain visible on the English route while a translation is unavailable. The owner is responsible for media rights, accurate descriptions and confidentiality. Unfinished showcase entries remain drafts.
