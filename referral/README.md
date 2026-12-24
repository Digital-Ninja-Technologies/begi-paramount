# Referral and agent portal

The portal at begiparamount.com/referral, for agents, referrers and the Begi team (PRD sections 5, 12.4 and 14).

**Status: review version.** Every screen works, but on invented sample data kept in the visitor's own browser. There is no database, password, email or Odoo connection yet. Do not put real client or bank details into it.

## Run it

```
npm install
npm run dev        # http://localhost:3000/referral
npm test
npm run typecheck
```

## Where things are

| Path | What it holds |
| --- | --- |
| `app/portal` | Agent and referrer screens |
| `app/admin` | Begi team screens. `users/new` and `users/[id]` set one person's permissions |
| `lib/config.ts` | Companies, divisions, stages, roles and the permission list |
| `lib/permissions.ts` | The one permission check, and the rules for who can grant what |
| `lib/actions.ts` | Everything that changes data. Each action checks permission itself |
| `lib/select.ts` | Balances, always worked out from earnings and withdrawals |
| `lib/seed.ts` | Sample data |
| `lib/store.tsx` | Keeps the sample data in the browser. The server replaces this |

Amounts are whole numbers of kobo. Permissions are saved per person: a role only fills in the starting set, so check the permission with `can()` and never the role name.

## Assumptions to confirm with the client

- Agents and referrers share one system, and an agent is a type of referrer.
- The portal serves Begi Paramount, BFM, Begi Clean and Gavikina Energy. Settings has a switch for each.
- Gavikina's website already has its own "Become an agent" page and says commission is tiered by system size. Here its rate is a sample percentage. Decide whether its agents move here, and add its real tiers.
- Gavikina's website must read `?ref=` links before shared links can credit an agent.
- Commission rates, the smallest withdrawal, the terms and the FAQs are samples.
- The 14-day holding period, the 90-day link and the 48-hour pause after a bank change are the PRD's proposals.
- The permission list follows PRD 5.4, plus "Record a client payment", because that action creates commission.

## Before launch

1. Add a database and server API that run `lib/actions.ts`, with permission checks on the server for reads as well as changes.
2. Add real sign-in: passwords, phone codes for agents, staff invitations and rate limits.
3. Remove the yellow review bar (`ReviewBar`) and the sample data.
4. Store uploaded documents, and encrypt bank details.
5. Connect Odoo for paid invoices and vendor bills, and the company products for stage changes.
6. Send the notifications in PRD 14.9, and check bank account names.
7. Let a super admin edit role defaults. They are set in `lib/config.ts` for now.
