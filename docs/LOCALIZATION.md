# Localization

Public routes are prefixed with `/ru` or `/en`. The prefix wins for an explicit URL. Unprefixed public requests use the valid `nkex-locale` preference cookie first, then weighted accepted languages, then English. Switching language links to the equivalent route. The current switch does not write a preference cookie. A later unprefixed request therefore depends on any existing valid cookie and the browser’s language settings. The proxy uses locale-specific content language and the root layout sets `html lang`. English copy uses British English for provider-generated text, while the current Open Graph language code is `en_US`. The owner UI is Russian.

Static interface copy lives in `src/i18n/dictionaries`. Keep dictionary keys in sync and use `LocaleLink` for internal public paths. Shared locale configuration also determines SEO alternates. The selected project category uses its original stored identifier in query strings while labels can be translated.

## Dynamic content

| Record | Translated fields |
| --- | --- |
| Projects | Title, descriptions, category label, gallery captions, SEO title and description |
| Profile | Specialization, subtitle, description and focus areas |
| Skills | Description |
| Experience | Position, location, description and achievements |
| Settings | Site description |

Translation records use `translations.en.entries`. Each entry contains a source fingerprint, value and `manual` flag. Gallery entries are keyed by storage path; list entries use fingerprints of source items. Slugs, URLs, technology names and other identifiers remain stable. Localized content is read from Supabase using the applicable row policy or settings projection. Page rendering never makes a provider request.

## Provider and editor workflow

The server integration accepts only a DeepL Free key ending in `:fx`, the Free HTTPS origin, source `RU` and target `EN-GB`. It batches changed Cyrillic values, up to 50 entries and a 120,000-byte batching threshold, with a seven-second timeout per request. A live quota check queries the provider; available quota depends on the account.

Automatic processing follows a successful source write or eligible publication. Unchanged values skip translation. A revision check prevents the result from overwriting concurrent edits. On failure, the source and previous usable English values remain. Missing values fall back to source. Manual values take precedence and retry preserves them. Clearing a manual value allows it to be managed automatically again. Bulk processing scans eligible records and stops after 25 updates or a provider failure; relaunch it to continue.

When adding a localized field, extend the source field map, wire its localized read and editor label, and decide how to key repeated items. If the field is exposed through a restricted projection, update the projection with a migration. Verify original, missing, automatic, manual, changed-source and provider-outage paths.
