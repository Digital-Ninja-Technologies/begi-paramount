import {
  COMPANIES,
  company,
  DAY,
  lastEvent,
  monthly,
  naira,
  nairaShort,
  plural,
  results,
  visibleReferrals,
  visibleWithdrawals,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import {
  BarChart,
  Empty,
  PageHead,
  ReferralPill,
  Section,
  Table,
  Two,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";

export function AdminDashboardView() {
  const { db, user, may, covers } = useAdmin();
  const [co, setCo] = useState("");
  const [days, setDays] = useState("90");
  const since = Date.now() - Number(days) * DAY;
  const mine = COMPANIES.filter((c) => covers(c.id));
  const referrals = visibleReferrals(db, user).filter(
    (r) => !co || r.companyId === co,
  );
  const r = results(db, referrals, since);

  const requested = visibleWithdrawals(db, user).filter(
    (w) => w.status === "requested",
  );
  const approved = visibleWithdrawals(db, user).filter(
    (w) => w.status === "approved",
  );
  const flagged = visibleReferrals(db, user).filter((x) => x.flag);
  const unpaid = visibleReferrals(db, user).filter(
    (x) => x.status === "won" || x.status === "part_paid",
  );
  const pending = db.referrers.filter((x) => x.status === "pending");
  const sum = (l: { amount: number }[]) =>
    naira(l.reduce((n, w) => n + w.amount, 0));

  type TodoItem =
    | {
        n: number;
        label: string;
        detail: string;
        to: "/admin/withdrawals";
        search?: { status?: "approved" };
      }
    | {
        n: number;
        label: string;
        detail: string;
        to: "/admin/referrals";
        search?: { view?: "won" | "flagged" };
      }
    | {
        n: number;
        label: string;
        detail: string;
        to: "/admin/referrers";
        search?: { status?: "pending" };
      };

  const candidates: Array<TodoItem | null> = [
    may("withdrawals.approve") && requested.length
      ? {
          n: requested.length,
          to: "/admin/withdrawals",
          label: `${requested.length === 1 ? "Withdrawal" : "Withdrawals"} to review`,
          detail: `${sum(requested)} requested`,
        }
      : null,
    may("withdrawals.pay") && approved.length
      ? {
          n: approved.length,
          to: "/admin/withdrawals",
          search: { status: "approved" },
          label: `Approved ${approved.length === 1 ? "withdrawal" : "withdrawals"} to pay`,
          detail: `${sum(approved)} to transfer`,
        }
      : null,
    may("referrals.view") && may("invoices.record") && unpaid.length
      ? {
          n: unpaid.length,
          to: "/admin/referrals",
          search: { view: "won" },
          label: "Waiting for the client to pay",
          detail: "Record each payment when it comes in",
        }
      : null,
    may("referrals.approve") && flagged.length
      ? {
          n: flagged.length,
          to: "/admin/referrals",
          search: { view: "flagged" },
          label: `Flagged ${flagged.length === 1 ? "referral" : "referrals"} to check`,
          detail: "Possible duplicates or existing clients",
        }
      : null,
    may("referrers.approve") && pending.length
      ? {
          n: pending.length,
          to: "/admin/referrers",
          search: { status: "pending" },
          label: `New ${pending.length === 1 ? "person" : "people"} to approve`,
          detail: pending.map((p) => p.name).join(", "),
        }
      : null,
  ];
  const todo = candidates.filter((x): x is TodoItem => x !== null);

  const recent = [...referrals]
    .sort((a, b) => lastEvent(b).at.localeCompare(lastEvent(a).at))
    .slice(0, 6);
  const most = Math.max(...r.byCompany.map((c) => c.revenue), 1);

  return (
    <>
      <PageHead
        title="Dashboard"
        text={
          user.allCompanies
            ? "All companies"
            : mine.map((c) => c.name).join(", ")
        }
      />
      {todo.length > 0 && (
        <ul className="todo" aria-label="Waiting for you">
          {todo.map((t) => (
            <li key={`${t.to}-${t.label}`}>
              <Link to={t.to} search={t.search}>
                <b>{t.n}</b>
                <span>
                  <strong>{t.label}</strong>
                  <small>{t.detail}</small>
                </span>
                <ChevronRight aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {(may("reports.view") || may("referrals.view")) && (
        <div className="filters" style={{ margin: "2.25rem 0 1.25rem" }}>
          {mine.length > 1 && (
            <select
              aria-label="Company"
              value={co}
              onChange={(e) => setCo(e.target.value)}
            >
              <option value="">All companies</option>
              {mine.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Period"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          >
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 12 months</option>
          </select>
        </div>
      )}

      {may("reports.view") && (
        <>
          <dl className="figures">
            <div>
              <dt>Revenue from referrals</dt>
              <dd>{nairaShort(r.revenue)}</dd>
              <small>{plural(r.payments, "client payment")}</small>
            </div>
            <div>
              <dt>Referrals sent</dt>
              <dd>{r.sent}</dd>
              <small>by {plural(r.people, "person", "people")}</small>
            </div>
            <div>
              <dt>Won</dt>
              <dd>{r.sent ? `${Math.round((r.won / r.sent) * 100)}%` : "–"}</dd>
              <small>
                {r.won} of {r.sent} sent
              </small>
            </div>
            <div>
              <dt>Commission owed now</dt>
              <dd>{naira(r.owed)}</dd>
              <small>any period</small>
            </div>
            <div>
              <dt>Commission paid out</dt>
              <dd>{naira(r.paidOut)}</dd>
              <small>in this period</small>
            </div>
          </dl>
          <div className="cols" style={{ marginTop: "2.5rem" }}>
            <BarChart
              title="Commission earned each month"
              data={monthly(db, referrals)}
              format={naira}
              short={nairaShort}
            />
            {r.byCompany.length > 1 && !co && (
              <div>
                <h3 style={{ marginBottom: "1rem" }}>Revenue by company</h3>
                {r.byCompany.map((c) => (
                  <div key={c.id} className="meter">
                    <span>{company(c.id).short}</span>
                    <strong>{naira(c.revenue)}</strong>
                    <i
                      style={
                        {
                          "--w": `${(c.revenue / most) * 100}%`,
                        } as CSSProperties
                      }
                    />
                    <small>
                      {plural(c.sent, "referral")}, {c.won} won
                    </small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {may("referrals.view") && (
        <Section
          title="Latest referral activity"
          actions={<Link to="/admin/referrals">See all referrals</Link>}
        >
          <Table
            label="Latest referral activity"
            rows={recent}
            href={(x) => `/admin/referrals/${x.id}`}
            empty={<Empty title="No referrals yet" />}
            cols={[
              {
                head: "Client",
                cell: (x) => (
                  <Two a={x.organisation || x.clientName} b={x.id} />
                ),
              },
              {
                head: "Company",
                cell: (x) => (
                  <Two a={company(x.companyId).short} b={x.service} />
                ),
              },
              {
                head: "Sent by",
                cell: (x) =>
                  db.referrers.find((p) => p.id === x.referrerId)?.name ?? "–",
              },
              {
                head: "Stage",
                cell: (x) => <ReferralPill r={x} flags />,
              },
            ]}
          />
        </Section>
      )}

      {!todo.length && !may("reports.view") && !may("referrals.view") && (
        <Empty title="Nothing to show here">
          <p>Use the menu to open the areas you have access to.</p>
        </Empty>
      )}
    </>
  );
}
