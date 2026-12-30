---
name: clarifying-questions
description: How to clarify ambiguous requirements, scope, trade-offs, and product decisions using structured interactive questions (single-select, multi-select, and custom input). Load whenever a task has ambiguity, multiple valid approaches, or choices the user should make instead of guessing.
---

# Clarifying questions

Whenever a task has real ambiguity, multiple valid approaches, scope choices,
or product/design trade-offs, proactively ask the user using the structured
interactive question tool (`ask_question` in Antigravity, `AskUserQuestion` in
Claude Code) instead of guessing or dumping plain-text bulleted questions.

## When to ask interactively

- **Scope or priority is open:** several areas could be tackled first, or
  optional extras could be included or deferred.
- **Architecture trade-offs:** API contract shape, auth flow, backend
  integration boundaries, or breaking vs backwards-compatible paths.
- **Unconfirmed client decisions:** business rules, commission rates, legal
  terms, or contact details listed in `apps/website/CONTENT-TODO.md`.
- **Additive feature toggles:** use multi-select (`is_multi_select: true`).

## How to write good questions

1. Give brief context first (what you found and the key trade-offs).
2. Put the recommended choice first, prefixed with `(Recommended)`.
3. Keep batches tight: 1–4 high-leverage questions with 2–4 concrete options.
4. Rely on the UI's built-in "Other" option — never add a manual "Other" item.
