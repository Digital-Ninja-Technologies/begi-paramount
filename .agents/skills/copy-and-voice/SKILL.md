---
name: copy-and-voice
description: Begi Paramount voice and copy rules for every word visitors, agents, referrers, or Begi staff read across apps/website and apps/referral-portal — calm B2B authority, British/Nigerian spelling, sentence case, Naira/kobo and WAT formatting, plain direct labels, no hype, no prose em dashes, and draft placeholder discipline. Load before writing or changing user-facing text.
---

# Copy and voice

Begi Paramount Investment Ltd handles corporate procurement, government
contracts, facility management referrals, and agent commission payouts in
Nigeria. Write plainly and factually, like an experienced commercial team
explaining exact terms.

Load `human-writing` alongside this skill to remove AI-sounding phrasing.

## Principles

1. **Plain, concrete facts.** State what happened, what is owed, or what to do
   next without filler narration.
2. **Adults, not children.** Avoid cheerleading ("Welcome back!", "Awesome!",
   "Oops!") and avoid the word "successfully" in confirmation messages.
3. **Calm errors.** Explain what failed or was refused and what the person
   should do next (e.g. `Enter the 10-digit account number.`).
4. **Placeholder discipline (`apps/website`).** Keep unconfirmed client details
   marked with `Tbc` and `site.contact.confirmed = false` until the client
   signs off. Never invent addresses, phone numbers, RC numbers, or completed
   projects.

## Mechanics

- **Spelling: British / Nigerian.** organisation, programme, centre, colour,
  enquire / enquiry, cancelled, authorised.
- **Sentence case** on headings, buttons, labels, dialog titles, and menu items.
  Preserve proper nouns and acronyms (Nigeria, Lagos, Begi Paramount, BFM,
  Gavikina Energy, OEM, CSV, PDF, WAT).
- **No em dashes (`—`) in user-facing prose.** Use a comma, colon, full stop,
  or parentheses instead.
- **Currency & numbers:** Nigerian Naira formatted from integer kobo with
  `naira()` / `nairaShort()` from `@begi-paramount/domain` (`en-NG` grouping).
- **Time zone:** `Africa/Lagos` (`WAT`), formatted via `date()` / `dateTime()`
  from `@begi-paramount/domain`.
- **Loading text:** `-ing` plus real ellipsis (`Loading…`, `Saving…`).
- **Toast / status copy:** Short past tense (`Referral sent.`, `Rule ended.`,
  `Settings saved.`).
