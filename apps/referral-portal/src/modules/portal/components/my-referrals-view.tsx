import {
  COMPANIES,
  newestFirst,
  type ReferralStatus,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Empty, PageHead, Table, Tabs } from "#/components/ui";
import { useMe } from "#/lib/store";
import { referralCols } from "./referral-cols";

export type PortalStageFilter =
  | "all"
  | "submitted"
  | "progress"
  | "won"
  | "paid"
  | "closed";

const GROUPS: {
  id: PortalStageFilter;
  label: string;
  has: ReferralStatus[] | null;
}[] = [
  { id: "all", label: "All", has: null },
  { id: "submitted", label: "Submitted", has: ["submitted"] },
  {
    id: "progress",
    label: "In progress",
    has: ["contacted", "inspection", "quoted"],
  },
  { id: "won", label: "Won", has: ["won", "part_paid"] },
  { id: "paid", label: "Client paid", has: ["paid"] },
  { id: "closed", label: "Closed", has: ["lost", "not_eligible"] },
];

export function MyReferralsView({
  initialStage,
}: {
  initialStage?: PortalStageFilter;
}) {
  const { db, me } = useMe();
  const [stage, setStage] = useState<PortalStageFilter>(
    initialStage && GROUPS.some((g) => g.id === initialStage)
      ? initialStage
      : "all",
  );
  const [co, setCo] = useState("");

  useEffect(() => {
    if (initialStage && GROUPS.some((g) => g.id === initialStage)) {
      setStage(initialStage);
    }
  }, [initialStage]);

  const mine = newestFirst(
    db.referrals.filter(
      (r) => r.referrerId === me.id && (!co || r.companyId === co),
    ),
  );
  const of = (id: PortalStageFilter) => {
    const has = GROUPS.find((g) => g.id === id)?.has;
    return has ? mine.filter((r) => has.includes(r.status)) : mine;
  };

  return (
    <>
      <PageHead
        title="My referrals"
        actions={
          me.status === "active" && (
            <Link className="btn" to="/portal/refer">
              Refer a client
            </Link>
          )
        }
      />
      <div className="filters">
        <Tabs
          label="Stage"
          value={stage}
          onChange={setStage}
          items={GROUPS.map((g) => ({
            id: g.id,
            label: g.label,
            count: of(g.id).length,
          }))}
        />
        <select
          aria-label="Company"
          value={co}
          onChange={(e) => setCo(e.target.value)}
        >
          <option value="">All companies</option>
          {COMPANIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <Table
        key={stage + co}
        label="My referrals"
        rows={of(stage)}
        cols={referralCols}
        href={(r) => `/portal/referrals/${r.id}`}
        empty={
          <Empty title="Nothing here">
            <p>No referrals match these filters.</p>
          </Empty>
        }
      />
    </>
  );
}
