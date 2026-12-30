# Begi Paramount

Turborepo + pnpm monorepo for Begi Paramount Investment Ltd.

## Apps

| Path | What it is | Stack | Address |
| --- | --- | --- | --- |
| [`apps/website/`](apps/website) | Corporate website | Astro 7 | begiparamount.com |
| [`apps/referral-portal/`](apps/referral-portal) | Referral platform and agent portal (review version, sample data by default) | Vite 8 + TanStack Router + Query + Table v9 + Base UI | begiparamount.com/referral |

## Packages

| Path | Package | Purpose |
| --- | --- | --- |
| [`packages/domain/`](packages/domain) | `@begi-paramount/domain` | Pure domain logic: kobo money arithmetic, commission rules, permissions, balances, reporting, seed data, and domain tests |
| [`packages/contracts/`](packages/contracts) | `@begi-paramount/contracts` | Shared Zod v4 schemas for forms, API payloads, and router search params |
| [`packages/api-client/`](packages/api-client) | `@begi-paramount/api-client` | Framework-agnostic HTTP client with bearer auth, Zod error extraction, and `FormData` support |
| [`packages/ui/`](packages/ui) | `@begi-paramount/ui` | Shared shadcn/Base UI primitives and Tailwind v4 Begi Paramount design tokens |

## Commands

Run from the repository root:

```bash
pnpm install
pnpm dev                                 # run all apps via Turborepo
pnpm --filter @begi-paramount/website dev     # website on :4321
pnpm --filter @begi-paramount/referral-portal dev    # referral portal on :3000/referral
pnpm --filter @begi-paramount/referral-portal generate-routes
pnpm typecheck
pnpm test
pnpm check                               # Biome lint + format check
pnpm build
pnpm ui:verify /referral /referral/sign-up
```

## Deployment

Each app deploys as its own Vercel project from this monorepo:

- Website: set Root Directory to `apps/website` (`apps/website/vercel.json` rewrites `/referral` and `/referral/*` to the referral project).
- Referral portal: set Root Directory to `apps/referral-portal`. Configure `VITE_API_BASE_URL`, `VITE_USE_MOCKS`, `VITE_BASE_PATH=/referral`, and `VITE_WEBSITE_URL`.
