---
name: pull-request
description: How to open or update a pull request for Begi Paramount, including blast-radius assessment and verification evidence. Load whenever preparing a branch for review or opening/updating a PR.
---

# Pull requests

Load `commit` first if anything is uncommitted. Check existing PRs with
`gh pr list --head <branch>` before creating a new one.

## Gather before writing

```bash
git fetch origin
git log --oneline origin/main..HEAD
git diff --stat origin/main...HEAD
```

## Blast radius (required section)

Answer each item (write "None" rather than omitting):

- **Affected**: `apps/website`, `apps/referral-portal`, `packages/domain`,
  `packages/contracts`, `packages/api-client`, `packages/ui`, or root tooling.
- **Data / API**: API contract, kobo/basis-point calculations, or Zod schema
  updates.
- **Config**: env vars (`VITE_*`, `PUBLIC_*`), `vercel.json` rewrites, or
  `turbo.json` changes.
- **Compatibility**: URL changes, `localStorage` keys (`begi_paramount_ref`,
  `begi-referral-review-v3`), or `/referral` basepath impact.
- **Risk**: Low / Medium / High, with one sentence explaining why.
- **Rollback**: whether reverting the merge commit is sufficient.

## Description template

```markdown
## Summary
<2-4 sentences: what changes and why.>

## Changes
- **<Area>**: <what changed>.

## Blast radius
- **Affected**: ...
- **Data / API**: ...
- **Config**: ...
- **Compatibility**: ...
- **Risk**: Low/Medium/High: <why>
- **Rollback**: ...

## Verification
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- `pnpm ui:verify` (desktop `1440×900` and mobile `390×844` screenshots inspected).
- **Not tested**: <explicitly note anything not exercised>.
```

## Hard rule

**No AI attribution** anywhere in the PR title or body.
