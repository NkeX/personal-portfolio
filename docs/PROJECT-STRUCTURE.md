# Project structure

```text
.
├── .env.example, package.json, package-lock.json
├── next.config.ts, tsconfig.json, eslint.config.mjs, postcss.config.mjs
├── README.md, CHANGELOG.md
├── docs/                         Technical guides and static reference artifacts
├── scripts/                      Local lifecycle scripts and test entry points
├── supabase/
│   ├── config.toml               Local Supabase settings
│   └── migrations/               Ordered SQL schema and policy changes
└── src/
    ├── proxy.ts                  Locale negotiation and internal owner routing
    ├── app/
    │   ├── [lang]/(site)/         Home, About, Works and detail UI
    │   ├── admin/                Login, protected console, actions and media handler
    │   ├── api/hit/               Analytics ingestion
    │   ├── project-media/        Public media handler
    │   └── opengraph-image.png/  Default social preview handler
    ├── components/               Feature UI and CSS Modules
    ├── config/                   Static brand and social metadata
    ├── i18n/                     Locale routing, dictionaries and metadata helpers
    ├── lib/
    │   ├── admin/                Owner checks, form validation and media mutations
    │   ├── analytics/            Event parsing and reporting access
    │   ├── about/, projects/     Content repositories and asset helpers
    │   ├── site/                 Public settings projection reader
    │   ├── supabase/             Typed clients and database contract
    │   └── translations/         Field model, provider integration and persistence
    └── types/                    Application-facing content shapes
```

Place route entry points and page-local actions next to their App Router callers. Put reusable feature UI in the existing `components` subtree, accompanying CSS in the local module, and reusable server-only code in `lib`. Keep API and authorization decisions on the server. Client modules may consume shared pure helpers and serializable data. Extend a [migration](DATABASE.md) and its typed Supabase contract together. Add automated scenarios under `scripts` when they require direct Supabase access or exercise pure routing logic.
