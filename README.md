# NkeX Portfolio

[Live site](https://nkex.win/en) · [Selected work](https://nkex.win/en/works) · [About](https://nkex.win/en/about)

A bilingual developer portfolio built with Next.js, React, TypeScript and Tailwind CSS. Supabase provides PostgreSQL, authentication and private storage. Sharp processes uploaded images.

## What visitors can do

| Page | Features |
| --- | --- |
| [Home](https://nkex.win/en) | Explore the interactive particle wordmark, navigate to the portfolio and open social links. |
| [Works](https://nkex.win/en/works) | Filter projects by category, open a case study and browse its image gallery, technologies and external links. |
| [About](https://nkex.win/en/about) | Read the developer profile, browse skills by category and follow a timeline of roles and achievements. |

## What the owner can manage

The dashboard separates editing from publication. A project can be saved as a draft, previewed privately and published at a stable URL. The media library groups uploads by project. The owner can also update the profile, reorder skills and achievements, and choose which social links appear on the home page.

## Languages, search and analytics

- **English and Russian** — language links preserve the current page. Editors can review automatic translations and override individual fields. Missing translations fall back to the source text.
- **Search and sharing** — public pages include canonical and alternate language links. The sitemap and social previews help visitors discover and share projects.
- **Visit reports** — the dashboard separates visits from page views and shows traffic by date range. The owner can exclude the current browser from collection.

## Documentation

| Topic | Guides |
| --- | --- |
| Product | [Owner console](docs/ADMIN.md) · [About page](docs/ABOUT-PAGE.md) · [Design system](docs/DESIGN.md) |
| Engineering | [Architecture](docs/ARCHITECTURE.md) · [Project structure](docs/PROJECT-STRUCTURE.md) · [Data model](docs/DATA-MODEL.md) · [Project media](docs/MEDIA.md) |
| Public site | [Localization](docs/LOCALIZATION.md) · [Visitor analytics](docs/ANALYTICS.md) · [Search and sharing](docs/SEO.md) |
| Configuration | [Setup](docs/SETUP.md) · [Environment reference](docs/ENVIRONMENT.md) · [Owner authentication](docs/AUTH.md) · [Security model](docs/SECURITY.md) |
| Operations | [Development workflow](docs/DEVELOPMENT.md) · [Database operations](docs/DATABASE.md) · [Deployment and operations](docs/DEPLOYMENT.md) · [Verification guide](docs/TESTING.md) |

## Getting started

Use Node.js 22.13+ within the 22.x series or Node.js 24.x with npm 10 or later.

1. Install dependencies with `npm ci`.
2. Copy [`.env.example`](.env.example) to `.env.local` and follow the [setup guide](docs/SETUP.md) to connect your own Supabase project.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

## Repository layout

| Directory | Contents |
| --- | --- |
| [src/app](src/app) | Public pages, dashboard and route handlers |
| [src/components](src/components) | Layouts, galleries and editor controls |
| [src/lib](src/lib) | Authentication, data access and media processing |
| [supabase/migrations](supabase/migrations) | Database schema, access policies and storage |
| [scripts](scripts) | Development utilities and local checks |

## Checks

```sh
npm run lint
npm run typecheck
npm run test:locale
npm run test:trailer
npm run test:description
npm run test:analytics
npm run build
```

See [Deployment](docs/SETUP.md#deployment) for production checks and recovery.

## License

[MIT](LICENSE) © 2026 NkeX
