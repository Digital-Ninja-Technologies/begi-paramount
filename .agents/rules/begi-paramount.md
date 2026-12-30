# Begi Paramount

Turborepo + pnpm monorepo for Begi Paramount Investment Ltd
(`begiparamount.com`): corporate website and multi-company referral & agent
portal covering Begi Paramount, BFM (Begi Facility Management), Begi Clean, and
Gavikina Energy.

- `apps/website`: Astro 7 static corporate website covering company profile,
  five business divisions (Procurement & General Supply, Government &
  Institutional Contracts, Project Contracting & Delivery, OEM Partnerships &
  Distribution, Fleet Management & Mobility Solutions), industries, projects,
  partnerships, and enquiry forms.
- `apps/referral-portal`: Vite 8 + TanStack Router + TanStack Query + TanStack Table
  v9 referral platform and agent/admin portal mounted at `/referral`. Uses a
  browser sample store while `VITE_USE_MOCKS=true`; connects to an external
  backend via `VITE_API_BASE_URL` when `VITE_USE_MOCKS=false`.
- `packages/domain`: pure domain logic (kobo arithmetic, BigInt basis-point
  part payments, commission rules, per-user permissions, company scoping,
  reporting, CSV sanitisation, seed data, and Vitest domain tests).
- `packages/contracts`: shared Zod v4 validation schemas for forms, API payloads,
  and router search params.
- `packages/api-client`: framework-agnostic HTTP client with bearer auth,
  `FormData` support, 401 handling, and structured Zod error parsing.
- `packages/ui`: shared shadcn/ui + Base UI (`@base-ui/react`) primitives and
  Tailwind v4 Begi Paramount design tokens.

## Rules

- **Clarify interactively when ambiguous.** Load `clarifying-questions` and use
  the structured interactive question tool (`ask_question` / `AskUserQuestion`)
  whenever scope, requirements, or trade-offs are open.
- **No attribution in git.** Never add `Co-Authored-By` trailers,
  "Generated with ..." lines, or any AI attribution to commits, pushes, or PRs.
- **Load the matching skill before editing** (`.agents/skills/`):
  - **Planning & collaboration:** `clarifying-questions`.
  - **UI & copy (load before writing JSX/Astro):** `begi-ui` (brand palette,
    `--cut` hanging tabs, arrow roof clip-path, CSS layering, mobile `390px`
    hygiene, Base UI gotchas), `copy-and-voice` (calm corporate B2B voice,
    British spelling, sentence case, Naira/WAT conventions, placeholder marker
    discipline), `human-writing` (Wikipedia `WP:AISIGNS` anti-AI copy check —
    preserving "Paramount" in the legal company name!).
  - **Domain & architecture:** `referral-domain` (kobo integers, BigInt part
    payments, `can()` permissions, company scoping, Gavikina form-only rule,
    audit trail), `routes-and-ui` (thin TanStack Router routes, `/referral`
    basepath & Vercel rewrite contract, Astro static routes),
    `api-and-contracts` (`@begi-paramount/api-client`, `@begi-paramount/contracts`, module
    `api.ts` + `query-options.ts`, mock-to-backend transition).
  - **UI verification & delivery:** `ui-verification` (`pnpm ui:verify` +
    interactive Playwright script for authenticated flows and dialogs),
    `commit`, `pull-request`.
- **Never create `apps/website/src/pages/referral.astro`.** Static files win
  over the Vercel rewrites in `apps/website/vercel.json`.
- **Never publish placeholder contact details.** Launch builds of
  `apps/website` fail when `PUBLIC_DRAFT_MARKERS=false` and
  `site.contact.confirmed` is still `false`.
- **Money & permissions:** Keep all money in whole kobo and percentages in
  basis points. Always call `can(user, permission, companyId)` from
  `@begi-paramount/domain` — never branch on role names.
- Every change must pass Biome (`pnpm check`), TypeScript (`pnpm typecheck`),
  tests (`pnpm test`), and `pnpm build` for affected packages.

## Commands

```bash
pnpm dev                                              # turbo dev across apps
pnpm --filter @begi-paramount/website dev                  # website on :4321
pnpm --filter @begi-paramount/referral-portal dev                 # portal on :3000/referral
pnpm --filter @begi-paramount/referral-portal generate-routes     # regenerate routeTree.gen.ts
pnpm typecheck                                        # turbo typecheck
pnpm test                                             # turbo test (engine, schemas, api-client)
pnpm check                                            # biome lint + format check
pnpm check:fix                                        # biome check --write
pnpm build                                            # turbo build
pnpm ui:verify /referral /referral/sign-up            # desktop + mobile QA screenshots
pnpm ui:verify / --base-url http://localhost:4321     # website QA screenshots
pnpm playwright:install                               # install Chromium once
```

## Layout

```text
apps/
  website/src/         Astro 7 corporate site (components, data, layouts, pages, scripts, styles)
  referral-portal/src/
    components/        shared portal chrome (shell, ui, gate, commission, trail,
                       confirm-provider, async-boundary, catch-boundary)
    lib/               api-client.ts, query-client.ts, store.tsx (review mode)
    modules/           vertical feature slices: auth, portal, admin-dashboard,
                       referrals, referrers, withdrawals, rules, reports,
                       users, activity, settings
    routes/            thin TanStack Router file routes (/, /sign-up, /portal/*, /admin/*)
    store/             dialog-store.ts
    styles/            app.css (imports @begi-paramount/ui/globals.css + portal styles)
packages/
  domain/src/          types, config, permissions, format, select, actions, report, seed
  contracts/src/       Zod v4 schemas + search param validators
  api-client/src/      HTTP client factory + ApiError
  ui/src/              shared Base UI primitives + Begi Tailwind v4 globals.css
scripts/
  ui-verify.ts         Playwright desktop + mobile QA runner
```

## Style

- Brand palette: logo blue `#2856a4`, deep blue `#1c3f7d`, green `#3aaa35`,
  accessible green text `#23761f`, navy `#13234a`, ink `#1a2238`, muted
  `#545d73`, line `#d9dfea`, tint `#edf2fa`.
- Fonts: Plus Jakarta Sans (headings, standing in for TT Commons) and Barlow
  (body, standing in for Bahnschrift). Keep `apps/website/src/styles/global.css`
  and `packages/ui/src/styles/globals.css` in step.
- Biome: double quotes, spaces, organized imports. Path aliases `@/` and `#/` in
  `apps/referral-portal`.

## Environment

`apps/referral-portal/.env.example`:
- `VITE_API_BASE_URL` (default `http://localhost:4000/api`)
- `VITE_USE_MOCKS` (`true` for browser review mode, `false` for live backend)
- `VITE_BASE_PATH` (default `/referral`)
- `VITE_WEBSITE_URL` (default `https://begiparamount.com`)

`apps/website/.env.example`:
- `PUBLIC_FORMS_ENDPOINT`
- `PUBLIC_DRAFT_MARKERS`
