# Development workflow

Use the runtime requirements and bootstrap commands in the [README](../README.md). Install exactly the locked dependencies with `npm ci`. Start Docker and use the pinned Supabase CLI. A fresh stack reads `supabase/config.toml`, disables signup and applies migrations with seeding disabled. The owner is provisioned separately.

## Working locally

Use `npm run dev -- --hostname 127.0.0.1`. The PowerShell helper `scripts/start-local.ps1` starts Docker Desktop if needed, waits for Docker, starts Supabase and starts the dev server on port 3000. Use Ctrl+C to stop the foreground Next.js process. The companion `scripts/stop-local.ps1` recognizes its Next.js dev child and stops the local Supabase stack while retaining data. For independently started production processes, use their own lifecycle controls.

Before preparing a production build, stop the dev process and run the checks in [testing](TESTING.md). Use `npm run build` and `npm run start -- --hostname 127.0.0.1`. Pass `--port 3100` after the double dash to inspect a separate build when another process owns port 3000. Use a configured hostname consistently in the browser so owner cookies and Origin match.

## Schema and code changes

Create a new ordered migration and review `db push --local --dry-run` before applying it. Generate types to a temporary file with `npx.cmd supabase@3.5.0 gen types --local --lang typescript --schema public`. Compare the output before updating `src/lib/supabase/database.types.ts`, which uses curated application contracts. Preserve hand-maintained types and check migration and application revisions together. Never reset a stack containing owner content to troubleshoot a migration.

Follow the [project structure](PROJECT-STRUCTURE.md) and keep server-only logic out of client components. Run checks, inspect staged files and confirm that the environment and media backups are excluded from Git. Push the agreed branch without rewriting shared history.

| Symptom | Diagnosis |
| --- | --- |
| Port 3000 is occupied | Inspect the owning process or use a different local port. |
| Home works but Works/About fails | Confirm Supabase is running, the bare URL and publishable key are paired, and migrations match. |
| Admin path returns 404 | Check configuration format and restart. Direct `/admin` is intentionally unavailable. |
| Login loops or submits without success | Check Origin/Host agreement, secure cookie transport, owner UUID binding and Auth availability. |
| Old endpoint or outdated HTML | Check which process owns the port and restart it from the fresh build. |
