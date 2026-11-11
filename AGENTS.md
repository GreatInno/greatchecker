<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Signed-in areas (dashboard, check, institution, admin) use `AppShell`, public pages use `SiteShell` — keeps the workspace separate from the marketing site.
- Support chatbot answers with the local Lovable AI key when present, otherwise forwards to the Lovable-hosted `/api/public/support-chat` — so non-Lovable hosts (Vercel) still get real answers.
- Desktop downloads are minimal Electron wrappers that open the hosted app; stage only the Electron entry point and package manifest so secrets and unrelated source are never included.
- Heuristic document analysis stays server-only in `src/lib/analysis.server.ts`; keep sentence-level rules deterministic and cover them with focused Bun tests so fallback behavior stays auditable.
