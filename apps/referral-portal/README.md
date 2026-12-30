# Referral and agent portal (`@begi-paramount/referral-portal`)

The portal at `begiparamount.com/referral` for agents, referrers, and the Begi team.

Built with **Vite 8 + TanStack Router + TanStack Query + TanStack Table v9 + Base UI (`@begi-paramount/ui`)**, designed to connect to an external backend via `VITE_API_BASE_URL`.

**Status: review version.** By default (`VITE_USE_MOCKS=true`), every screen runs on sample data stored in the visitor's browser via `src/lib/store.tsx`. Do not enter real client or bank details until the external backend is wired up.

## Run it

From the monorepo root:

```bash
pnpm install
pnpm --filter @begi-paramount/referral-portal dev              # http://localhost:3000/referral
pnpm --filter @begi-paramount/referral-portal generate-routes  # regenerate src/routeTree.gen.ts
pnpm test                                          # runs @begi-paramount/domain, schemas, api-client tests
pnpm typecheck
pnpm build
```

## Environment

Copy `.env.example` to `.env`:

- `VITE_API_BASE_URL`: external backend base URL (default `http://localhost:4000/api`)
- `VITE_USE_MOCKS`: `true` enables the browser sample-data store and top `ReviewBar`; set `false` once the external backend is connected
- `VITE_BASE_PATH`: deployment mount path (default `/referral`)
- `VITE_WEBSITE_URL`: corporate website URL used on the sign-in/sign-up logo link

## Structure

- `src/routes/` — thin TanStack Router file routes (`/`, `/sign-up`, `/portal/*`, `/admin/*`)
- `src/modules/<name>/` — vertical feature slices (`api.ts`, `query-options.ts`, `components/`)
- `src/components/` — shared portal chrome (`shell.tsx`, `ui.tsx`, `gate.tsx`, `commission.tsx`, `trail.tsx`, `confirm-provider.tsx`, `async-boundary.tsx`, `catch-boundary.tsx`)
- `src/lib/` — `api-client.ts`, `query-client.ts`, `store.tsx` (review-mode store)
- `src/store/` — `dialog-store.ts` (`@tanstack/react-store`)
- `src/styles/app.css` — imports `@begi-paramount/ui/globals.css` plus portal layout/component styles

Pure domain logic (kobo arithmetic, commission calculation, permission checks, reporting, seed data) lives in [`packages/domain`](../../packages/domain).

## Before launch

1. Connect the external backend to each module's `api.ts` and `query-options.ts`, running the same rules as `@begi-paramount/domain` server-side for both reads and writes.
2. Replace email-only review sign-in with real authentication (passwords, phone OTP for agents, staff invitations, rate limits).
3. Set `VITE_USE_MOCKS=false` to hide `ReviewBar` and disable the browser sample store.
4. Store uploaded documents in object storage and encrypt bank details at rest.
5. Verify bank account names (NUBAN resolution) and send email/SMS/WhatsApp notifications.
6. Support editable role defaults if required (currently defined in `@begi-paramount/domain/src/config.ts`).
