# NkeX Personal Portfolio

NkeX is a Russian and English developer portfolio with a private console for one owner. Visitors can browse published work and professional experience. The owner manages content, media, translations, social links and first-party visit reports.

The application uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 and Supabase PostgreSQL, Auth and Storage. Sharp normalizes media. DeepL API Free is optional.

## Get started

Use Git, Node.js 22.13+ within the 22 series or Node.js 24, npm 10+, and Docker with its engine running. Run these commands from the repository root in PowerShell.

```powershell
npm ci
npx.cmd supabase@3.5.0 start
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npx.cmd supabase@3.5.0 status
```

Copy the local API URL and publishable key into `.env.local`, following the [environment guide](docs/ENVIRONMENT.md). Keep existing values when reusing a checkout. Apply outstanding migrations with `npx.cmd supabase@3.5.0 db push` after confirming the printed target is local. Configure the [owner account](docs/AUTH.md) to use the console.

```powershell
npm.cmd run dev -- --hostname 127.0.0.1
```

Open `http://localhost:3000/ru` or `http://localhost:3000/en`. A clean database starts without sample content. Home can fall back to built-in settings during an API outage; the catalog and About require the database.

| Command | Purpose |
| --- | --- |
| `npm run lint` | ESLint with zero permitted warnings |
| `npm run typecheck` | Generate Next.js route types and run TypeScript |
| `npm run test:locale` | Locale negotiation tests |
| `npm run build` | Build and type-check the production application |
| `npm run start -- --hostname 127.0.0.1` | Serve the built artifact on loopback |

## Documentation

| Area | Guides |
| --- | --- |
| Product and interface | [Specification](docs/SPEC.md), [design](docs/DESIGN.md), [About](docs/ABOUT-PAGE.md) |
| Code and data | [Architecture](docs/ARCHITECTURE.md), [project structure](docs/PROJECT-STRUCTURE.md), [database](docs/DATABASE.md), [data model](docs/DATA-MODEL.md) |
| Content | [Owner console](docs/ADMIN.md), [localization](docs/LOCALIZATION.md), [media](docs/MEDIA.md), [analytics](docs/ANALYTICS.md) |
| Operations | [Environment](docs/ENVIRONMENT.md), [authentication](docs/AUTH.md), [security](docs/SECURITY.md), [deployment](docs/DEPLOYMENT.md), [SEO](docs/SEO.md) |
| Contribution and verification | [Development](docs/DEVELOPMENT.md), [testing](docs/TESTING.md), [changelog](CHANGELOG.md) |
