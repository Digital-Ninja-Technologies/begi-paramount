import {
  company,
  date,
  lastEvent,
  naira,
  type Referral,
} from "@begi-paramount/domain";
import { type Col, ReferralPill, Two } from "#/components/ui";

export const referralCols: Col<Referral>[] = [
  {
    head: "Client",
    cell: (r) => (
      <Two
        a={r.organisation || r.clientName}
        b={r.organisation ? r.clientName : undefined}
      />
    ),
  },
  {
    head: "Company",
    cell: (r) => <Two a={company(r.companyId).short} b={r.service} />,
  },
  {
    head: "Value",
    num: true,
    cell: (r) => (r.estimatedValue ? naira(r.estimatedValue) : "–"),
    hideEmpty: (r) => !r.estimatedValue,
  },
  { head: "Last update", cell: (r) => date(lastEvent(r).at) },
  { head: "Stage", cell: (r) => <ReferralPill r={r} /> },
];
