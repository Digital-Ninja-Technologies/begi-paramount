---
name: ui-verification
description: Visual QA and screenshot verification for Begi Paramount using `pnpm ui:verify` (Playwright). Load and run after any UI update, new route, layout tweak, dialog change, or responsive update across apps/referral-portal or apps/website.
---

# UI verification (`pnpm ui:verify`)

Never assume a UI change works from `tsc` and `vite build` alone. Capture and
visually inspect real desktop (`1440×900`, 2x) and mobile (`390×844`, 2x)
screenshots before finishing.

## Prerequisites

1. Check whether the target dev server is already running before starting one:
   - `apps/referral-portal`: `pnpm --filter @begi-paramount/referral-portal dev` (`http://localhost:3000/referral`)
   - `apps/website`: `pnpm --filter @begi-paramount/website dev` (`http://localhost:4321`)
2. Install Playwright Chromium once per machine if missing:
   `pnpm playwright:install`

## Fast path: `pnpm ui:verify`

```bash
# Referral portal public routes
pnpm ui:verify /referral /referral/sign-up --out <artifact-dir>

# Corporate website routes
pnpm ui:verify / /divisions /company-profile --base-url http://localhost:4321 --out <artifact-dir>
```

`pnpm ui:verify` verifies reachability, captures desktop fold, desktop full,
and mobile full PNGs (`en-NG`, `Africa/Lagos`), and exits non-zero on any
`pageerror`, `console.error`, or horizontal overflow.

## Authenticated portal & admin states

For `/referral/portal/*`, `/referral/admin/*`, dialogs, tabs, and the
permission matrix, write a disposable `.mjs` script in the conversation scratch
directory (`<appDataDir>/brain/<conversation-id>/scratch/`), sign in through
the top `ReviewBar` (`<select>`), navigate through the affected views and
dialogs, assert zero console/page errors and zero overflow on both `1440×900`
and `390×844`, and save PNGs to the artifact directory. Never commit temporary
scripts or `.ui-verify/`.

## Inspection checklist

Open every captured PNG with `read_file` and verify:

1. **Brand fidelity:** Begi blue (`#2856a4`), green (`#3aaa35`), navy
   (`#13234a`), hanging-tab corners (`--cut`), and angled roof-line accents.
2. **Logos & media:** Crisp SVGs loaded from `/referral/brand/*` with zero 404s.
3. **Responsive hygiene (`1440px` & `390px`):** Zero horizontal overflow;
   mobile tables stack with `data-label`; referrer bottom `.tabbar` is clear of
   toasts and content.
4. **Copy & voice:** British spelling, sentence case, Naira formatting, no
   hype words, no unrequested prose em dashes.
5. **Clean runtime:** Zero `pageerror`, zero `console.error` (including Base UI
   `nativeButton` warnings).
