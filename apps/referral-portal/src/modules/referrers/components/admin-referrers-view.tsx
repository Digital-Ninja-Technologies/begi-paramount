import {
  date,
  newestFirst,
  REFERRER_TYPE,
  type ReferrerStatus,
  visibleReferrals,
} from "@begi-paramount/domain";
import { useEffect, useState } from "react";
import { Need } from "#/components/shell";
import {
  Empty,
  ExportButton,
  PageHead,
  Table,
  Tabs,
  Two,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";
import { ReferrerPill } from "./referrer-pill";

export type AdminReferrerStatusFilter = "all" | ReferrerStatus;

export function AdminReferrersView({
  initialStatus,
}: {
  initialStatus?: AdminReferrerStatusFilter;
}) {
  return (
    <Need any={["referrers.view"]}>
      <Referrers initialStatus={initialStatus} />
    </Need>
  );
}

function Referrers({
  initialStatus,
}: {
  initialStatus?: AdminReferrerStatusFilter;
}) {
  const { db, user, may } = useAdmin();
  const [status, setStatus] = useState<AdminReferrerStatusFilter>(
    initialStatus ?? "all",
  );
  const [q, setQ] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
    }
  }, [initialStatus]);

  const base = newestFirst(db.referrers).filter(
    (r) =>
      (!type || r.type === type) &&
      `${r.name} ${r.email} ${r.phone} ${r.organisation ?? ""} ${r.code}`
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const rows = base.filter((r) => status === "all" || r.status === status);
  const sent = (id: string) =>
    visibleReferrals(db, user).filter((r) => r.referrerId === id);
  const count = (s: AdminReferrerStatusFilter) =>
    s === "all" ? base.length : base.filter((r) => r.status === s).length;

  return (
    <>
      <PageHead
        title="Agents and referrers"
        actions={
          <ExportButton
            permission="referrers.export"
            name="Agents and referrers"
            rows={() => [
              [
                "Name",
                "Type",
                "Status",
                "Phone",
                "Email",
                "Organisation",
                "Code",
                "Joined",
              ],
              ...rows.map((r) => [
                r.name,
                REFERRER_TYPE[r.type],
                r.status,
                r.phone,
                r.email,
                r.organisation ?? "",
                r.code,
                r.createdAt.slice(0, 10),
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
          placeholder="Search name, phone, email or code"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All types</option>
          {Object.entries(REFERRER_TYPE).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <div className="filters">
        <Tabs
          label="Status"
          value={status}
          onChange={setStatus}
          items={[
            { id: "all", label: "All", count: count("all") },
            { id: "pending", label: "To approve", count: count("pending") },
            { id: "active", label: "Active", count: count("active") },
            { id: "suspended", label: "Suspended", count: count("suspended") },
            { id: "rejected", label: "Rejected", count: count("rejected") },
          ]}
        />
      </div>
      <Table
        label="Agents and referrers"
        rows={rows}
        href={(r) => `/admin/referrers/${r.id}`}
        empty={
          <Empty title="Nobody matches">
            <p>Try another search or status.</p>
          </Empty>
        }
        cols={[
          {
            head: "Name",
            cell: (r) => <Two a={r.name} b={r.organisation ?? r.email} />,
          },
          { head: "Type", cell: (r) => REFERRER_TYPE[r.type] },
          ...(may("referrals.view")
            ? [
                {
                  head: "Referrals",
                  num: true,
                  cell: (r: { id: string }) => sent(r.id).length,
                },
                {
                  head: "Won",
                  num: true,
                  cell: (r: { id: string }) =>
                    sent(r.id).filter((x) =>
                      ["won", "part_paid", "paid"].includes(x.status),
                    ).length,
                },
              ]
            : []),
          { head: "Joined", cell: (r) => date(r.createdAt) },
          { head: "Status", cell: (r) => <ReferrerPill status={r.status} /> },
        ]}
      />
    </>
  );
}
