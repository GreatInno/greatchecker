# Repository guidance

- Signed-in areas (dashboard, check, institution, admin) use `AppShell`; public pages use `SiteShell`.
- Supabase handles authentication and application data. Preserve the existing Supabase client, auth routes, database schema, and row-level security policies when making changes.
- Never commit private API keys, service-role keys, credentials, or production environment files.
- Desktop downloads are minimal Electron wrappers that open the hosted app; stage only the Electron entry point and package manifest so secrets and unrelated source are never included.
- Heuristic document analysis stays server-only in `src/lib/analysis.server.ts`; keep sentence-level rules deterministic and cover them with focused Bun tests so fallback behavior stays auditable.
