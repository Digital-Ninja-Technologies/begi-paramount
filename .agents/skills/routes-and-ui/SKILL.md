---
name: routes-and-ui
description: Routing, /referral basepath, Vercel rewrite contract, search param validation, routeTree.gen.ts generation, dialog/confirm stores, and Astro static site rules across apps/referral-portal and apps/website. Load before adding, moving, or removing routes or changing deployment rewrites.
---

# Routes, basepath & deployment contract

## `apps/referral-portal` (TanStack Router)

Mounted at **`/referral`** via `VITE_BASE_PATH=/referral` (default).

- **Thin routes:** Keep files in `apps/referral-portal/src/routes/` minimal —
  `validateSearch` (Zod schemas from `@begi-paramount/contracts`) -> delegate to a
  view component in `apps/referral-portal/src/modules/<name>/components/`.
- **Dynamic params:** Read via `Route.useParams()` inside the route component.
- **Active nav links:** Use `<Link to={href} activeProps={{ "aria-current": "page" }} activeOptions={{ exact: href === home }}>` so TanStack Router handles the
  `/referral` basepath automatically. Never compare raw `location.pathname`
  strings against unprefixed paths.
- **Static assets:** Reference files in `apps/referral-portal/public/` via
  `${import.meta.env.BASE_URL}...` (e.g.
  `${import.meta.env.BASE_URL}brand/begi-paramount-logo-white.svg`), never
  hardcoded `/brand/...` or `/referral/brand/...`.
- **Error boundaries:** Route layouts use `DashboardCatchBoundary`
  (`src/components/catch-boundary.tsx`); async views wrap in `AsyncBoundary`.
- **Global dialogs & confirms:** Use `dialogStore` (`src/store/dialog-store.ts`)
  and `useConfirm()` (`src/components/confirm-provider.tsx`).

### Route tree generation

Never hand-edit `apps/referral-portal/src/routeTree.gen.ts`. Run:

```bash
pnpm --filter @begi-paramount/referral-portal generate-routes
```

after adding, moving, or removing route files.

## `apps/website` (Astro 7) & Vercel rewrite contract

- Public site runs at `begiparamount.com` with Root Directory `apps/website`.
- `apps/website/vercel.json` rewrites `/referral` and `/referral/:path*` to the
  separately deployed `apps/referral-portal` Vercel project.
- **Never create `apps/website/src/pages/referral.astro`.** Astro static files
  take precedence over Vercel rewrites and would hide the portal.
- Referral links on `apps/website` come from `site.referral` in
  `apps/website/src/data/site.ts`.
