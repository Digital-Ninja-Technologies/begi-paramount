---
name: api-and-contracts
description: External backend integration patterns across @begi-paramount/api-client, @begi-paramount/contracts, and apps/referral-portal/src/modules/* (api.ts, query-options.ts, VITE_API_BASE_URL, VITE_USE_MOCKS review mode). Load before adding API calls, Zod schemas, TanStack Query hooks, or switching screens from the mock store to the live backend.
---

# API clients, contracts & backend transition

## Shared packages

- **`@begi-paramount/api-client` (`packages/api-client`):** Framework-agnostic
  `createApiClient()` factory with:
  - Automatic `Authorization: Bearer <token>` header injection.
  - Proper `FormData` handling (omits `Content-Type: application/json` so the
    browser sets the multipart boundary).
  - Global `401` handling via `onUnauthorized` (skipping `/auth/login` and
    `/auth/sign-in`).
  - Structured Zod `errors.formErrors` / `errors.fieldErrors` extraction into
    `ApiError`.
- **`@begi-paramount/contracts` (`packages/contracts`):** Shared Zod v4 schemas for
  auth, referrals, commission rules, payments, withdrawals (10-digit NUBAN),
  users, settings/content, and router search params.

## Module structure (`apps/referral-portal/src/modules/<name>/`)

Each vertical feature module contains:
- `api.ts`: typed HTTP functions calling `apiClient` from `#/lib/api-client`.
- `query-options.ts`: TanStack Query `queryOptions(...)` factories and key
  builders (`referralKeys`, `referrerKeys`, `withdrawalKeys`, etc.).
- `components/`: view and feature components.

## Switching from review mode to the live backend

Currently `VITE_USE_MOCKS=true` enables `StoreProvider` (`src/lib/store.tsx`)
and the yellow `ReviewBar`. When wiring the external backend:

1. Ensure the backend enforces every rule in `@begi-paramount/domain` server-side
   (kobo arithmetic, `can()` permissions, company scoping, audit trail).
2. Replace `useStore()` / `useMe()` / `useAdmin()` reads and `run()` mutations
   inside each module view with `useQuery(moduleQueryOptions(...))` and
   `useMutation(...)` calling that module's `api.ts` functions (invalidating
   matching query keys on success).
3. Wire real auth token storage via `setAuthToken()` in `src/lib/api-client.ts`.
4. Set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL=<production url>`.
5. Verify with `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm ui:verify`.
