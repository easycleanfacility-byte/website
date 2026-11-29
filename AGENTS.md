> [!IMPORTANT]
> This project no longer uses Lovable or Supabase. It runs as a Node server
> (`npm run build && npm start`) with a local SQLite database and uploads in
> `DATA_DIR` (default `./data`, git-ignored). Avoid rewriting published git
> history (force pushing, or amending/rebasing pushed commits).

- **Database.** `src/server/db.ts` holds the schema as an append-only list of
  migrations; add a new entry, never edit a shipped one. Everything under
  `src/server/` is server-only and blocked from the browser bundle.
- **Server functions.** Admin server functions live in `src/ecfs/admin/*.functions.ts`,
  use the `requireAdmin` middleware, and import `@/server/*` only inside handlers.
- **Secrets.** Never commit `.env` or the `data/` folder.

- Keep the ECFS landing page and detail routes server-rendered; load visual enhancements (such as the GSAP scroll parallax) client-only after hydration, so they never block access to page content and the page still reads correctly without them.
- Share service, sector, location, and FAQ data between visible pages and structured metadata to prevent content drift.
- Use explicit routes for primary ECFS navigation and preserve the original slug-based detail URLs so existing links remain valid.
- Centralize photo references and illustrative alt text in the ECFS imagery module so page cards and detail views stay consistent.
- Keep blog articles in one shared content module used by the directory, article routes, and sitemap so published entries stay in sync.
- Editable content goes through `src/ecfs/content-registry.ts`: the TypeScript content modules stay the defaults, and admin edits are applied to those same objects in place. When adding content that admins should edit, register a document there; when a module derives values from content at import time, recompute them in a rebuild hook (see `rebuildDetails`, `rebuildSeo`) so edits reach every page, sitemap and structured-data block.
- Never send unpublished (draft) blog content to the browser; the router dehydrates `publicSnapshot()` only.
