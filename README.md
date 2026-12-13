# NkeX Portfolio

[Live site](https://nkex.win/en) · [Selected work](https://nkex.win/en/works) · [About](https://nkex.win/en/about)

A personal portfolio with a filterable project gallery, a professional timeline and a private dashboard for managing content and images.

Built with Next.js, TypeScript and Tailwind CSS. Supabase provides PostgreSQL, authentication and private media storage. Sharp processes uploaded images.

For the bilingual version with translations and visit analytics, see [release/v1.0.0](https://github.com/NkeX/personal-portfolio/tree/release/v1.0.0).

## Getting started

Use Node.js 22.13+ within the 22.x series or Node.js 24.x with npm 10 or later.

1. Install dependencies with `npm ci`.
2. Copy [`.env.example`](.env.example) to `.env.local` and follow the [setup guide](docs/SETUP.md) to connect your own Supabase project.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

## Publishing a project

Create a draft in the dashboard. Add a title, description and cover, then arrange the gallery and write alternative text for each image. Preview the draft before publishing. Only published projects appear in the public gallery.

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
