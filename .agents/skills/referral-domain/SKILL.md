---
name: referral-domain
description: Authoritative business rules for @begi-paramount/domain — integer kobo money, BigInt basis-point proportional part payments, 14-day holding period, 90-day attribution, 48-hour bank change pause, per-user permissions (can(), never role checks), company scoping, last super-admin guard, Gavikina form-only rule, and CSV safety. Load before modifying domain logic, permissions, commission rules, or payment/withdrawal flows.
---

# Referral & commission domain (`@begi-paramount/domain`)

All pure business rules live in `packages/domain/src/` and are covered by
Vitest tests in `packages/domain/tests/{money,permissions}.test.ts`. The
external backend must execute the exact same invariants server-side for both
reads and writes.

## 1. Money & part-payment invariants

- **Amounts are integer kobo** (`100` kobo = `₦1`). Never store floating-point
  Naira.
- **Percentages are basis points** (`250` = `2.5%`, `10000` = `100%`).
- **`share()` uses `BigInt`** because large government/corporate contract
  invoices in kobo can exceed `Number.MAX_SAFE_INTEGER`.
- **Proportional part payments:** Paying `50%` of an invoice earns `50%` of the
  commission (including caps and fixed amounts). Summing parts always equals
  the exact commission on the whole invoice.
- **Balances are derived, never stored:** Always compute `pending`, `available`,
  `processing`, and `withdrawn` from `earnings` and `withdrawals` via
  `balance()`.
- **Holding period (default 14 days):** Counted from the date the **client
  paid** (`paidOn`), not the date the admin entered it.
- **Reversals:** A payment can only be reversed if its commission has not yet
  been allocated to a non-rejected withdrawal. Reversed rows stay in the ledger
  with `reversed: true`.
- **Per-referral commission overrides:** Admins with `rules.create` can set a
  custom commission on a single referral **only before the first payment**.
- **Rule snapshotting:** A referral keeps the commission rule active on the day
  it was submitted. Service-specific rules override company-wide rules.

## 2. Attribution & company rules

- **Attribution window (default 90 days):** Captured on `apps/website` via
  `?ref=CODE` into `localStorage` (`begi_paramount_ref`) and sent with enquiry
  forms.
- **Gavikina Energy is form-only:** `gavikina` intentionally omits `site` in
  `COMPANIES` (`packages/domain/src/config.ts`). Do not render a share link for
  Gavikina; agents refer Gavikina clients using the form.
- **Duplicate detection:** Same phone, email, or organisation for the same
  company flags the later referral. First valid referral wins; flagged
  referrals cannot move stages until cleared or marked `not_eligible`.
- **Self-referral blocked:** Referrers cannot submit their own phone or email.

## 3. Permissions & scoping

- **Never check `user.role` directly.** A role only populates starting
  permissions; permissions are saved **per person**. Always call
  `can(user, permission, companyId)` from `@begi-paramount/domain`.
- **Company scope (`inScope`):** Users scoped to specific companies cannot
  view or act on referrals/rules/withdrawals touching other companies. For
  multi-company withdrawals, acting requires covering **every** company whose
  earnings fund that withdrawal.
- **Delegation limits (`refuseUserChange`):**
  - Nobody can change their own permissions or suspend themselves.
  - Nobody can grant or remove permissions or companies they do not hold.
  - Only a `super_admin` can create, edit, or suspend another `super_admin`.
  - At least one active `super_admin` must always exist.
- **Bank change pause:** Changing bank details pauses withdrawals for 48 hours.
- **Audit trail:** Every mutation and CSV export appends an immutable
  `AuditEntry`.
- **CSV safety:** Always export via `csv()` in `packages/domain/src/format.ts`
  to neutralise spreadsheet formula injection (`=`, `+`, `-`, `@`).

## Verification

After any change to `packages/domain`:

```bash
pnpm --filter @begi-paramount/domain typecheck
pnpm --filter @begi-paramount/domain test
```
