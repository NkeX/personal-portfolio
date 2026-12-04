# Development and release verification

Install dependencies with npm ci. Use the local Supabase stack and the ignored .env.local template described in the README. Stop the development server before building, then test the exact production artifact on loopback.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:locale
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1
```

Use the checked-in API tests with a separate local Supabase stack. The About policy test requires an empty about_profile table. Both tests read local credentials through stdin and remove their temporary fixtures.

```powershell
npx.cmd supabase@3.5.0 status -o env | node scripts/test-supabase.mjs
npx.cmd supabase@3.5.0 status -o env | node scripts/test-about-supabase.mjs
```

## Verification checklist

- Check Home, Works, About and a published project in both languages. Verify locale navigation, focus, reduced motion and keyboard use. Test 320 × 568, 390 × 844, 768 × 1024, 1280 × 720 and 1920 × 1080.
- Exercise owner login, session renewal, anonymous and non-owner denial, and cross-origin requests. Use temporary records for edit, publish, unpublish and delete. Verify valid uploads, invalid type and size handling, and media visibility.
- Check social visibility, localization fallback, DeepL quota, failed translation, unchanged-text skips, manual edits and bulk processing. Verify that drafts and disabled URLs stay out of public responses.
- Send analytics through the trusted proxy, verify privacy signals and deduplication, and compare the console with the stored aggregate.
- Confirm HTTP statuses, canonical and hreflang tags, social images, sitemap, robots and temporary-host noindex.
- Profile Canvas and page interactions using representative mobile hardware and connection settings. Local lab measurements are useful for regression checks. Field INP requires real interaction measurements.

Review git diff and git status before pushing. Keep checkpoints and environment secrets untracked. Do not merge or create a release tag until acceptance.
