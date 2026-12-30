# Begi Paramount website

Corporate website for Begi Paramount Investment Ltd (PRD v1.3, section 12): company profile, five business divisions, industries, projects, partnerships and enquiry forms.

Built with [Astro](https://astro.build) as a static site, the same as the Begi Group website. It shares no code with that site (PRD 4.1).

## Run it

From the repository root:

```bash
pnpm install
pnpm --filter @begi-paramount/website dev       # http://localhost:4321
pnpm --filter @begi-paramount/website build     # static site in apps/website/dist/
pnpm --filter @begi-paramount/website preview   # serve the build
```

When deploying on Vercel, set the project's Root Directory to `apps/website`.

Needs Node 22.12 or newer.

## Settings

Copy `apps/website/.env.example` to `apps/website/.env`:

- `PUBLIC_FORMS_ENDPOINT`: where the forms POST to (multipart, because quotes can carry a file). While empty, the forms tell visitors to email instead.
- `PUBLIC_DRAFT_MARKERS`: `true` shows the yellow "To confirm" labels and tells search engines not to index the site. Set `false` for launch. A launch build stops with an error while the contact details are still placeholders.

## Content

| What | Where |
| --- | --- |
| Contact details, menu, sister companies | `src/data/site.ts` |
| The five divisions | `src/data/divisions.ts` |
| Industries | `src/data/industries.ts` |
| Leadership, registrations, completed projects | `src/data/company.ts` |

The "Completed projects" section appears on `/projects` once the first project is added. See [CONTENT-TODO.md](CONTENT-TODO.md) for everything still waiting on the client.

## Links that fill in the forms

- `/request-a-quote?division=<division slug>`
- `/partner-with-us?type=oem` (or `distributor`, `contractor`, `other`)

Any page opened with `?ref=CODE` keeps the code for 90 days and sends it with every form (PRD 14).

## Agent dashboard

`/referral` belongs to the agent dashboard, a separate app in [`../referral-portal`](../referral-portal) with its own Vercel project. `vercel.json` sends `/referral` and everything under it to that project. The links in the top bar, homepage section and footer come from `site.referral` (`src/data/site.ts`).

Don't add a page at `src/pages/referral.astro`: static files win over rewrites, so it would hide the dashboard. The rewrites only run on Vercel, so these links give a 404 in local previews.

## Brand

Logo blue `#2856A4` and green `#3AAA35`. The angled top on photos follows the arrow in the logo, and the hanging tabs come from the brand stationery. Fonts match the Begi Group website and are the same on every Begi website: Plus Jakarta Sans for headings and Barlow for body text, standing in for TT Commons and Bahnschrift until web licences are bought.
