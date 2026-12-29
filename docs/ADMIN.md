# Owner console

Sign in through the configured [owner path](AUTH.md). The console exposes the following operator workflows.

| Section | Supported work |
| --- | --- |
| Overview | Project counts, recent projects, shortcuts and a seven-day visit total |
| Works | Browse, filter, reorder, create, edit, publish, unpublish, preview and delete projects |
| Media | Browse objects by project, review linkage, preview and remove eligible unused objects |
| About | Edit the singleton profile, specialization, introduction and focus areas; choose draft or published state |
| Skills | Create, edit, order, show, hide and delete technologies within the profile |
| Experience | Create and edit roles, reorder achievements, configure dates and publication, and delete entries |
| Settings | Edit site name, description and the four social URL/visibility pairs |
| Translations | Review status, edit English values, retry, backfill and query remaining quota |
| Visits | Inspect visitors, visits and views by day in Tallinn, with breakdowns, and toggle collection in the current browser |

## Project publishing workflow

1. Set a title, slug, summary, category and optional full description, technologies, project URL and SEO text. The editor can suggest a slug; the server enforces uniqueness and lowercase alphanumeric segments separated by hyphens.
   The project form accepts a 2–100 character title, 10–240 character summary, up to 24,000 characters for the description and up to 240 characters for each gallery alt label. Optional URLs are limited to 2,048 characters and must use HTTP or HTTPS without credentials.
   The description is an introduction followed by sections. Each section has a heading, a text and an optional image from the gallery; sections can be added, removed and moved. A section with an image becomes a large row next to it. Sections without one are listed lower on the page, under Development. An image illustrates one section only and stays in the gallery.
2. Save as a draft and add a cover and an ordered gallery. Use clear alt text for informative gallery images; it is also the caption in the full-screen viewer. Refer to the [media limits and ownership rules](MEDIA.md). To add a trailer, paste a YouTube link. It appears in its own section, with the cover as the still image.
3. Open the private preview: it shows the page in the public design, without the site header. Publish once content and cover are ready. The console requires a cover to publish. Verify the localized detail routes and take the project offline with Unpublish when necessary.
4. Set the order with the ↑ and ↓ buttons in the Works list, sorted as on the site. Featured works always come first and move within their own group. The first one opens the Works page as a full-width poster: its first gallery image is the backdrop (the cover, if the gallery is empty), and its title and summary are the text. Large type uses the short name: the part before a dash, or after “·” or a colon, without brackets. The case page uses the same short name, split into two lines; the full title stays in the page metadata. A new work starts at the top.
5. Use the confirmation UI before deletion. Removing a reference may also delete the file. Removing the project deletes the row before attempting object cleanup.

Mutations compare the submitted `updated_at` revision when editing existing records. Reload a stale form and reapply the intended changes. A failed media cleanup can leave unused files visible in the media library; review linkage before retrying cleanup.

## Profile, experience and settings

Publish the profile before exposing visible skills. Use the visible switch per technology and sort order to set placement. Past published experience requires an end date, current positions leave it blank, and date ordering is checked. Optional URLs are validated. Entries remain private in draft state. See the [About composition](ABOUT-PAGE.md) and [database fields](DATA-MODEL.md).

Settings creates ID 1 on first save. Social URLs require HTTPS and no embedded credentials. A visible platform needs a URL. An off platform is rendered muted with no outbound link. Only supplied and enabled values leave the public settings projection.

For English text, use the [translation workflow](LOCALIZATION.md) after saving source content. See [analytics](ANALYTICS.md) for what the report counts and how your own browsers are left out.
