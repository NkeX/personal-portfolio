# Owner console

Open the configured owner path and sign in with the existing Supabase Auth account. The console covers project drafts and publication, private previews, linked media, the About profile, technologies, experience, social settings, translations and visitor reports.

Publish a project after reviewing its public text and media. Unpublishing removes the public detail and media access on the next request. Use the private preview to review drafts. Set the title, category, descriptions, technologies and optional SEO text, then add a cover and accessible gallery captions. Social settings require HTTPS profile URLs without embedded credentials. Disabled profiles stay out of the public URL projection.

## Translation workflow

Enter Russian source text. When configured, DeepL API Free translates new and changed Cyrillic text to British English during saves or publication. It translates project text, captions, categories and SEO fields, profile text, technology descriptions, experience and the site description. UUIDs, URLs, slugs, file paths and technology names retain their stored values.

The Translations section shows status, editable English fields, retry, quota and a bulk action for existing records. Save only intentional manual corrections. Manual fields take precedence over automatic translations. If the provider is unavailable, the original and the last usable translation are preserved. When no translation exists, the English page uses the source value. Page visits read Supabase and never call DeepL.

Keep DEEPL_API_KEY server-only. The optional DEEPL_API_URL and DEEPL_TARGET_LANG default to the Free HTTPS endpoint and EN-GB. The integration accepts only the Free endpoint and target. The quota view reports the allowance returned by DeepL for the configured account.

## Visitor reports

The Visitors section uses UTC date ranges and shows aggregate views, daily visitors, popular routes and traffic breakdowns. Events respect GPC and DNT. A visit starts with the first accepted page view from an IP address. Page views from that IP during the next two hours add to the view total. The next accepted view at or after two hours starts another visit. Devices on the same public IP share a window. The application stores rotating daily hashes and checks the previous day’s hash for visits spanning midnight. Historical rows keep their original counting method. Rows without a recorded visit start contribute to the headline totals, but are excluded from visit breakdowns and the mobile visit percentage. Each committed public screen sends a random event ID. The database ignores repeat delivery of that ID. A new opening or restore creates a new ID, even on the same path. Page and language breakdowns use views. Referrer, device, browser and country use visit starts, so navigation cannot overwrite attribution. Browser classification uses explicit user-agent markers where available. Generic webviews are reported according to the markers they expose. The configured database cleanup retains events for 180 days.
