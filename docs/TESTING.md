# Verification guide

## Automated checks in the repository

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:locale
npm.cmd run test:trailer
npm.cmd run test:description
npm.cmd run test:analytics
npm.cmd run build
```

`test:locale` exercises preference-cookie priority and weighted header negotiation, `test:trailer` checks YouTube links, and `test:description` checks that a description keeps its text when it is split into sections and saved again. `test:analytics` checks report days, visitor hashes and the country source. Lint and typecheck enforce source and route contracts. The production build generates the actual App Router artifact. The two Supabase scripts are explicit integration commands, not invoked by these package scripts.

Use an isolated, loopback Supabase stack with all migrations applied. Both scripts receive local maintenance credentials on stdin, create temporary test fixtures and attempt cleanup. Use a fresh stack for the About test, which asserts that `about_profile` is empty.

```powershell
npx.cmd supabase@3.5.0 status -o env | node scripts/test-supabase.mjs
npx.cmd supabase@3.5.0 status -o env | node scripts/test-about-supabase.mjs
```

The project script checks publish-versus-draft reading, ordinary account write denial and referenced, draft and orphan object access. The About script checks profile, skill visibility, experience, and unauthorized API writes. Those API scripts do not exercise all browser forms.

## Manual and integration matrix

| Area | Verify on the built application |
| --- | --- |
| Public | Home, Works, About and a published detail in both languages; links without JS, language preference, filters, empty and failed API states, missing slug status. |
| Owner | Direct internal URL denial, correct credentials and UUID, wrong credentials and rate limiting, stale session, logout, non-owner and cross-origin denial. |
| Content | Create and edit temporary work, stale revision refusal, publish and unpublish, private preview, public exclusion of drafts, and delete the test record. Check visible and hidden settings and About entries. |
| Media | Upload valid files, reject forged MIME, oversized and animated input; reorder, replace and remove objects; ensure attached public media disappears after unpublish. Test orphan cleanup after its grace period. |
| Localization | Automatic translation, unchanged source skip, manual priority, provider failure retention, fallback, bulk continuation and real quota display. |
| Analytics | Navigate, reload, go back and forward, switch languages and open another tab. Assert one row per opening and one row per retried UUID. Confirm prefetch, the owner's own browser and network, DNT/GPC and blocked routes produce no rows. |
| Attribution | Verify ten views from an Instagram entry create one attributed start. Use separate IPs and verify the 30-minute pause and daily rotation. Compare report metrics and units with the actual SQL results. |
| SEO | Canonical, hreflang, language, OG/Twitter, sitemap, robots, draft status and noindex on the temporary host. |
| Network security | Verify loopback-only Next.js ingress, proxy header overwrite behavior, inaccessible local infrastructure and no unexpected public tunnel. |

Test at 320 × 568, 390 × 844, 768 × 1024, 1280 × 720 and 1920 × 1080. Use keyboard navigation, visible focus, alternative text and reduced motion. Check body overflow and browser errors. Test performance with a production build on representative devices and network conditions. Lab interaction timings do not establish field INP.

Release acceptance requires green source checks, verified target migrations and backups, functional public and owner smoke tests, verified HTTPS ingress and privacy behavior, and owner approval. Do not treat a 204 analytics response or a green build alone as evidence that visits were stored.
