import {
  COMPANIES,
  company,
  DAY,
  monthly,
  naira,
  results,
  visibleReferrals,
} from "@begi-paramount/domain";
import { Printer } from "lucide-react";
import { useState } from "react";
import { Need } from "#/components/shell";
import { Empty, ExportButton, PageHead, Table, Tabs } from "#/components/ui";
import { useAdmin } from "#/lib/store";

type By = "company" | "person" | "month";

export function AdminReportsView() {
  return (
    <Need any={["reports.view"]}>
      <Reports />
    </Need>
  );
}

function Reports() {
  const { db, user, covers, may } = useAdmin();
  const [by, setBy] = useState<By>("company");
  const [days, setDays] = useState("365");
  const since = Date.now() - Number(days) * DAY;
  const all = visibleReferrals(db, user);
  const rows =
    by === "company"
      ? COMPANIES.filter((c) => covers(c.id)).map((c) => ({
          id: c.id as string,
          name: company(c.id).name,
          ...results(
            db,
            all.filter((r) => r.companyId === c.id),
            since,
          ),
        }))
      : by === "person"
        ? db.referrers
            .map((p) => ({
              id: p.id,
              name: p.name,
              ...results(
                db,
                all.filter((r) => r.referrerId === p.id),
                since,
              ),
            }))
            .filter((r) => r.sent || r.revenue)
            .sort((a, b) => b.revenue - a.revenue)
        : monthly(db, all)
            .reverse()
            .map((m) => ({
              id: m.long,
              name: m.long,
              ...results(db, all, m.start.getTime(), m.end.getTime()),
            }));
  const heads = {
    company: "Company",
    person: "Agent or referrer",
    month: "Month",
  };

  return (
    <>
      <PageHead
        title="Reports"
        actions={
          <>
            <ExportButton
              permission="reports.export"
              name={`Report by ${by}`}
              rows={() => [
                [
                  heads[by],
                  "Referrals sent",
                  "Won",
                  "Revenue (naira)",
                  "Commission earned (naira)",
                  "Paid out (naira)",
                  ...(by === "month" ? [] : ["Owed now (naira)"]),
                ],
                ...rows.map((r) => [
                  r.name,
                  r.sent,
                  r.won,
                  r.revenue / 100,
                  r.commission / 100,
                  r.paidOut / 100,
                  ...(by === "month" ? [] : [r.owed / 100]),
                ]),
              ]}
            />
            {may("reports.export") && (
              <button
                type="button"
                className="btn line"
                onClick={() => window.print()}
              >
                <Printer size={18} aria-hidden />
                Print or save as PDF
              </button>
            )}
          </>
        }
      />
      <div className="filters">
        <Tabs
          label="Group by"
          value={by}
          onChange={setBy}
          items={[
            { id: "company", label: "By company" },
            { id: "person", label: "By person" },
            { id: "month", label: "By month" },
          ]}
        />
        {by !== "month" && (
          <select
            aria-label="Period"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          >
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 12 months</option>
          </select>
        )}
      </div>
      <Table
        label={`Results by ${by}`}
        rows={rows}
        empty={<Empty title="Nothing in this period" />}
        cols={[
          { head: heads[by], cell: (r) => <strong>{r.name}</strong> },
          { head: "Sent", num: true, cell: (r) => r.sent },
          { head: "Won", num: true, cell: (r) => r.won },
          { head: "Revenue", num: true, cell: (r) => naira(r.revenue) },
          { head: "Commission", num: true, cell: (r) => naira(r.commission) },
          { head: "Paid out", num: true, cell: (r) => naira(r.paidOut) },
          ...(by === "month"
            ? []
            : [
                {
                  head: "Owed now",
                  num: true,
                  cell: (r: (typeof rows)[number]) => naira(r.owed),
                },
              ]),
        ]}
      />
      <p className="muted" style={{ marginTop: "1rem" }}>
        Won counts referrals sent in the period that have been won since.
      </p>
    </>
  );
}
