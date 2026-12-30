---
name: begi-ui
description: Begi Paramount UI and UX design system across apps/website and apps/referral-portal — brand palette (blue, blue-deep, green, navy, ink, tint), Plus Jakarta Sans + Barlow typography, hanging-tab corners (--cut), arrow-roof clip-path, CSS layering rules, shared @begi-paramount/ui primitives, mobile 390px hygiene, and Base UI gotchas. Load BEFORE designing, building, or restyling any page, card, table, form, modal, or component.
---

# Begi Paramount UI & UX design system

Begi Paramount serves corporate procurement buyers, government institutions,
referral agents, and internal finance staff. Every screen should feel clear,
grounded, and institutional.

Always load `copy-and-voice` (and `human-writing` for microcopy) alongside
this skill.

## 1. Brand palette & typography

Keep `apps/website/src/styles/global.css` and
`packages/ui/src/styles/globals.css` in step:

| Token | Value | Used for |
| --- | --- | --- |
| `--blue` / `brand-blue` | `#2856a4` | Primary actions, active sidebar item, hero/money panels |
| `--blue-deep` / `brand-blue-deep` | `#1c3f7d` | Hover states, roof-line geometric overlays |
| `--green` / `brand-green` | `#3aaa35` | Focus rings, progress bar, trail markers, tick marks |
| `--green-text` / `brand-green-text` | `#23761f` | Accessible green text and active switch backgrounds |
| `--navy` / `brand-navy` | `#13234a` | Sidebar shell, headings, table header borders, toasts |
| `--ink` / `brand-ink` | `#1a2238` | Primary body copy |
| `--muted` / `brand-muted` | `#545d73` | Secondary descriptions, labels, metadata |
| `--line` / `brand-line` | `#d9dfea` | Hairline row dividers and tab borders |
| `--tint` / `brand-tint` | `#edf2fa` | Subtle surface tints, table hover, empty states |

- Headings: **Plus Jakarta Sans** (`600`, `700`, `800`), standing in for
  TT Commons until web licences are purchased.
- Body: **Barlow** (`400`, `500`, `600`), standing in for Bahnschrift.
- Always apply `tabular-nums` to Naira amounts, percentages, dates, and table
  numeric columns (`[data-num]`).

## 2. Signature brand geometry

- **Hanging-tab corners (`--cut: 0 0 12px 12px`):** Buttons, status pills,
  sidebar active items, filter tabs, dialogs, and toast notifications carry
  squared top corners and rounded bottom corners — derived from Begi stationery.
- **Arrow roof line:** Used to clip corporate photos in `apps/website` and as
  the angled `::before` accent on `.money` and `.gate-intro` in `apps/referral-portal`.

## 3. CSS layering rule (`apps/referral-portal/src/styles/app.css`)

- `apps/referral-portal/src/styles/app.css` imports `@begi-paramount/ui/globals.css`
  (Tailwind v4) first.
- Keep bare HTML element resets (`h1`, `p`, `a`, `input`, `select`, `textarea`,
  `button`, `fieldset`) **inside `@layer base { ... }`**. Unlayered element
  selectors override Tailwind v4 utility classes used by `@begi-paramount/ui`
  primitives (`Dialog`, `AlertDialog`, `Toaster`, `NotFoundPage`).
- Keep semantic portal classes (`.shell`, `.side`, `.money`, `.table`, `.perm`,
  `.gate`, etc.) intact outside `@layer base`.

## 4. Mobile (`390px`) & responsive hygiene

- Every grid/flex child holding text or tables needs `min-width: 0`.
- At `<= 760px`, `.table:not(.plain)` automatically stacks into labelled
  key-value rows using `data-label` — always supply descriptive `head` labels.
- The referrer portal renders a fixed 4-tab bottom bar (`.tabbar`) on mobile;
  keep bottom padding (`padding-bottom: 7rem`) on `[data-kind="referrer"] main`
  and clear `.toast-wrap` above it.
- Keep `whitespace-nowrap` on status pills and numeric table columns.

## 5. Base UI (`@base-ui/react`) gotchas

- **No `asChild`.** Base UI uses `render={<Element />}`.
- **`Button` rendering a link:** Always pass `nativeButton={false}` when
  `<Button render={<Link ... />} />` renders an anchor.
- **Destructive actions:** Always use `variant="destructive"`.
- **Nested dialogs:** `@base-ui/react` skips `DialogBackdrop` for nested
  dialogs unless `forceRender` is true. Pass `forceOverlay` and an explicit
  `overlayClassName` on nested `DialogContent` components.
