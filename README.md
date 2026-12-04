# NkeX Personal Portfolio

A bilingual portfolio for an independent developer, with a private single-owner console for projects, professional profile, media, translations, site settings and visitor reports.

The application uses Next.js App Router, React, TypeScript, Tailwind CSS and Supabase. It renders public pages in Russian and English and stores source content and translations in PostgreSQL. DeepL API Free is optional for local development.

## Run locally

Use Node.js 22.13+ or 24, npm 10+, and Docker Desktop for the local Supabase stack.

```powershell
npm ci
npx.cmd supabase@3.5.0 start
Copy-Item .env.example .env.local
npm.cmd run dev -- --hostname 127.0.0.1
```

On an existing checkout, keep the current .env.local and apply pending migrations to the local stack with `npx supabase@3.5.0 db push`. Copy the local API URL and publishable key into .env.local before opening the catalog. See the [database guide](docs/DATABASE.md) for owner setup. Open http://localhost:3000 and use /ru or /en to select an explicit language.

## Documentation

- [Architecture and public routes](docs/ARCHITECTURE.md)
- [Database, media and backups](docs/DATABASE.md)
- [Administration and localization](docs/ADMIN.md)
- [Security and deployment](docs/SECURITY.md)
- [Development and release verification](docs/DEVELOPMENT.md)
- [Product scope](docs/SPEC.md) and [release notes](CHANGELOG.md)
