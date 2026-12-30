import {
  COMPANIES,
  company,
  date,
  naira,
  newestFirst,
  REFERRAL_STATUS,
  visibleReferrals,
} from "@begi-paramount/domain";
import { useEffect, useState } from "react";
import { Need } from "#/components/shell";
import {
  Empty,
  ExportButton,
  PageHead,
  ReferralPill,
  Table,
  Tabs,
  Two,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";

export type AdminReferralViewFilter =
  | "all"
  | "flagged"
  | "open"
  | "won"
  | "paid"
  | "closed";

const VIEWS: { id: AdminReferralViewFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "flagged", label: "Needs review" },
  { id: "open", label: "In progress" },
  { id: "won", label: "Waiting for payment" },
  { id: "paid", label: "Paid" },
  { id: "closed", label: "Closed" },
];

export function AdminReferralsView({
  initialView,
}: {
  initialView?: AdminReferralViewFilter;
}) {
  return (
    <Need any={["referrals.view"]}>
      <Referrals initialView={initialView} />
    </Need>
  );
}

function Referrals({ initialView }: { initialView?: AdminReferralViewFilter }) {
  const { db, user, covers } = useAdmin();
  const [view, setView] = useState<AdminReferralViewFilter>(
    initialView && VIEWS.some((v) => v.id === initialView)
      ? initialView
      : "all",
  );
  const [q, setQ] = useState("");
  const [co, setCo] = useState("");

  useEffect(() => {
    if (initialView && VIEWS.some((v) => v.id === initialView)) {
      setView(initialView);
    }
  }, [initialView]);

  const name = (id: string) =>
    db.referrers.find((r) => r.id === id)?.name ?? "Unknown";
  const base = newestFirst(visibleReferrals(db, user)).filter(
    (r) =>
      (!co || r.companyId === co) &&
      `${r.id} ${r.clientName} ${r.organisation} ${r.phone} ${r.email} ${name(r.referrerId)}`
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const of = (v: AdminReferralViewFilter) =>
    base.filter(
      (r) =>
        v === "all" ||
        (v === "flagged"
          ? !!r.flag
          : v === "open"
            ? !r.flag &&
              ["submitted", "contacted", "inspection", "quoted"].includes(
                r.status,
              )
            : v === "won"
              ? ["won", "part_paid"].includes(r.status)
              : v === "paid"
                ? r.status === "paid"
                : ["lost", "not_eligible"].includes(r.status)),
    );
  const rows = of(view);
  const companies = COMPANIES.filter((c) => covers(c.id));

  return (
    <>
      <PageHead
        title="Referrals"
        actions={
          <ExportButton
            permission="referrals.export"
            name="Referrals"
            rows={() => [
              [
                "Reference",
                "Company",
                "Service",
                "Client",
                "Organisation",
                "Phone",
                "Email",
                "Sent by",
                "Sent",
                "Stage",
                "Estimated value (naira)",
                "Flag",
              ],
              ...rows.map((r) => [
                r.id,
                company(r.companyId).name,
                r.service,
                r.clientName,
                r.organisation,
                r.phone,
                r.email,
                name(r.referrerId),
                r.createdAt.slice(0, 10),
                REFERRAL_STATUS[r.status].label,
                r.estimatedValue ? r.estimatedValue / 100 : "",
                r.flag ?? "",
              ]),
            ]}
          />
        }
      />
      <div className="filters">
        <input
          className="search"
          type="search"
          aria-label="Search"
          placeholder="Search client, agent or reference"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {companies.length > 1 && (
          <select
            aria-label="Company"
            value={co}
            onChange={(e) => setCo(e.target.value)}
          >
            <option value="">All companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="filters">
        <Tabs
          label="Show"
          value={view}
          onChange={setView}
          items={VIEWS.map((v) => ({ ...v, count: of(v.id).length }))}
        />
      </div>
      <Table
        key={view + q + co}
        label="Referrals"
        rows={rows}
        href={(r) => `/admin/referrals/${r.id}`}
        empty={
          <Empty title="No referrals match">
            <p>Try another search or view.</p>
          </Empty>
        }
        cols={[
          {
            head: "Client",
            cell: (r) => <Two a={r.organisation || r.clientName} b={r.id} />,
          },
          {
            head: "Company",
            cell: (r) => <Two a={company(r.companyId).short} b={r.service} />,
          },
          {
            head: "Sent by",
            cell: (r) => (
              <Two
                a={name(r.referrerId)}
                b={r.source === "link" ? "Through their link" : undefined}
              />
            ),
          },
          {
            head: "Value",
            num: true,
            cell: (r) => (r.estimatedValue ? naira(r.estimatedValue) : "–"),
            hideEmpty: (r) => !r.estimatedValue,
          },
          { head: "Sent", cell: (r) => date(r.createdAt) },
          { head: "Stage", cell: (r) => <ReferralPill r={r} flags /> },
        ]}
      />
    </>
  );
}
