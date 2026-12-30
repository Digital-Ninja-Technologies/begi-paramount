# Begi Paramount Agent Guide

Project rules live in `.agents/rules/begi-paramount.md` (symlinked at
`CLAUDE.md`), and project skills live in `.agents/skills/` (symlinked at
`.claude/skills/`). Always read `.agents/rules/begi-paramount.md` and the
relevant project skill before editing.

## Framework quick-notes (Turborepo + Astro 7 + TanStack Router + Base UI)

- **Monorepo packages:** Pure domain logic and tests live in
  `@begi-paramount/domain` (`packages/domain`), shared Zod schemas live in
  `@begi-paramount/contracts`, the HTTP client lives in `@begi-paramount/api-client`, and
  Base UI + Tailwind v4 primitives live in `@begi-paramount/ui`.
- **Two apps:**
  - `apps/website`: Astro 7 static corporate site (`begiparamount.com`).
    Never add `src/pages/referral.astro` because static files win over the
    Vercel rewrite to `apps/referral-portal`.
  - `apps/referral-portal`: Vite 8 + TanStack Router + TanStack Query + TanStack
    Table v9 portal mounted at `/referral` (`VITE_BASE_PATH=/referral`).
- **Routes & loaders:** Keep route files in `apps/referral-portal/src/routes/` thin
  (`validateSearch` with `@begi-paramount/contracts` -> module view component). Never
  hand-edit `routeTree.gen.ts`; run
  `pnpm --filter @begi-paramount/referral-portal generate-routes` after adding, moving, or
  removing routes.
- **Money & permissions:** All monetary amounts are integer **kobo** and
  percentages are **basis points** (`250` = `2.5%`). Always check permissions
  via `can(user, permission, companyId)` from `@begi-paramount/domain`, never by
  checking a role name.
- **Base UI (`@base-ui/react`):**
  - Uses `render={<Element />}` (not `asChild`). Pass `nativeButton={false}`
    when `<Button render={<Link ... />} />` renders a non-`<button>`.
  - Nested dialogs skip backdrops unless `forceRender` is true; pass
    `forceOverlay` (with an explicit `overlayClassName`) on nested
    `DialogContent` components.
  - Always use `variant="destructive"` for destructive actions.
- **CSS layering (`apps/referral-portal/src/styles/app.css`):** Base HTML element
  resets live inside `@layer base { ... }` so they never override Tailwind v4
  utilities on `@begi-paramount/ui` components.
- **UI verification is mandatory:** After any UI change, run `pnpm ui:verify`
  (and an interactive Playwright script for authenticated portal/admin views
  or dialogs) and inspect real desktop (`1440×900`) and mobile (`390×844`) PNGs
  before reporting work done.
