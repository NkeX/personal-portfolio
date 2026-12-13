# NkeX Portfolio

[Live site](https://nkex.win/en) · [Selected work](https://nkex.win/en/works) · [About](https://nkex.win/en/about)

A developer portfolio built with Next.js, React, TypeScript and Tailwind CSS. Supabase provides PostgreSQL, authentication and private storage. Sharp processes uploaded images.

## What visitors can do

| Page | Features |
| --- | --- |
| [Home](https://nkex.win/en) | Explore the interactive particle wordmark, navigate to the portfolio and open social links. |
| [Works](https://nkex.win/en/works) | Filter projects by category, open a case study and browse its image gallery, technologies and external links. |
| [About](https://nkex.win/en/about) | Read the developer profile, browse skills by category and follow a timeline of roles and achievements. |

## What the owner can manage

The dashboard separates editing from publication. A project can be saved as a draft, previewed privately and published at a stable URL. The media library groups uploads by project. The owner can also update the profile, reorder skills and achievements, and choose which social links appear on the home page.

## What the release adds

The [bilingual release](https://github.com/NkeX/personal-portfolio/tree/release/v1.0.0) adds English and Russian routes, translation review with manual overrides, visit reports, a sitemap and localized social previews. Its [technical guides](https://github.com/NkeX/personal-portfolio/tree/release/v1.0.0/docs) cover those features and their configuration. The setup below applies to `main`.

## Documentation

| Topic | Guides |
| --- | --- |
| Publishing | [Publishing guide](docs/ADMIN.md) |
| Engineering | [How the portfolio works](docs/ARCHITECTURE.md) · [Data model](docs/DATA-MODEL.md) |
| Operations | [Setup](docs/SETUP.md) · [Verification checklist](docs/TESTING.md) |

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
npm run build
```

See [Deployment](docs/SETUP.md#deployment) for production checks and recovery.

## License

[MIT](LICENSE) © 2026 NkeX
