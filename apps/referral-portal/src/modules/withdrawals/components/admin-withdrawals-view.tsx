import {
  company,
  date,
  earningCompany,
  maskAccount,
  naira,
  visibleWithdrawals,
  WITHDRAWAL_STATUS,
  type WithdrawalStatus,
} from "@begi-paramount/domain";
import { useEffect, useState } from "react";
import { Need } from "#/components/shell";
import {
  Empty,
  ExportButton,
  PageHead,
  Tabs,
  WithdrawalPill,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";
import { WithdrawalActions } from "./withdrawal-actions";

export type AdminWithdrawalStatusFilter = WithdrawalStatus | "all";

export function AdminWithdrawalsView({
  initialStatus,
}: {
  initialStatus?: AdminWithdrawalStatusFilter;
}) {
  return (
    <Need any={["withdrawals.view"]}>
      <Withdrawals initialStatus={initialStatus} />
    </Need>
  );
}

function Withdrawals({
  initialStatus,
}: {
  initialStatus?: AdminWithdrawalStatusFilter;
}) {
  const { db, user, may } = useAdmin();
  const [view, setView] = useState<AdminWithdrawalStatusFilter>(
    initialStatus ?? "requested",
  );

  useEffect(() => {
    if (initialStatus) {
      setView(initialStatus);
    }
  }, [initialStatus]);

  const all = visibleWithdrawals(db, user).sort((a, b) =>
    b.requestedAt.localeCompare(a.requestedAt),
  );
  const of = (v: AdminWithdrawalStatusFilter) =>
    all.filter((w) => v === "all" || w.status === v);
  const rows = of(view);
  const name = (id: string) =>
    db.referrers.find((r) => r.id === id)?.name ?? "Unknown";
  const account = (n: string) => (may("bank.view") ? n : maskAccount(n));

  return (
    <>
      <PageHead
        title="Withdrawals"
        text="Begi pays nothing until someone approves it here."
        actions={
          <ExportButton
            permission="withdrawals.export"
            name="Withdrawals"
            rows={() => [
              [
                "Request",
                "Name",
                "Amount (naira)",
                "Bank",
                "Account number",
                "Account name",
                "Status",
                "Requested",
                "Paid",
                "Reference",
              ],
              ...rows.map((w) => [
                w.id,
                name(w.referrerId),
                w.amount / 100,
                w.bank.bankName,
                may("bank.view")
                  ? `'${w.bank.accountNumber}`
                  : account(w.bank.accountNumber),
                w.bank.accountName,
                WITHDRAWAL_STATUS[w.status].label,
                w.requestedAt.slice(0, 10),
                w.paidAt?.slice(0, 10) ?? "",
                w.paidReference ?? "",
              ]),
            ]}
          />
        }
      />
      <div className="filters">
        <Tabs
          label="Status"
          value={view}
          onChange={setView}
          items={[
            {
              id: "requested",
              label: "To review",
              count: of("requested").length,
            },
            { id: "approved", label: "To pay", count: of("approved").length },
            { id: "paid", label: "Paid", count: of("paid").length },
            { id: "rejected", label: "Rejected", count: of("rejected").length },
            { id: "all", label: "All", count: all.length },
          ]}
        />
      </div>
      {!rows.length && (
        <Empty
          title={
            view === "requested" ? "Nothing to review" : "No withdrawals here"
          }
        />
      )}
      <div className="requests">
        {rows.map((w) => (
          <article key={w.id}>
            <div className="request-top">
              <div>
                <h2>{naira(w.amount)}</h2>
                <p>
                  {name(w.referrerId)}{" "}
                  <span className="muted">
                    {w.id}, {date(w.requestedAt)}
                  </span>
                </p>
              </div>
              <WithdrawalPill status={w.status} />
            </div>
            <div className="request-body">
              <dl className="facts">
                <div>
                  <dt>Bank</dt>
                  <dd>{w.bank.bankName}</dd>
                </div>
                <div>
                  <dt>Account</dt>
                  <dd>{account(w.bank.accountNumber)}</dd>
                </div>
                <div>
                  <dt>Name</dt>
                  <dd>{w.bank.accountName}</dd>
                </div>
                {w.paidReference && (
                  <div>
                    <dt>Reference</dt>
                    <dd>{w.paidReference}</dd>
                  </div>
                )}
                {w.rejectReason && (
                  <div>
                    <dt>Reason</dt>
                    <dd>{w.rejectReason}</dd>
                  </div>
                )}
                {w.reviewedBy && w.reviewedAt && (
                  <div>
                    <dt>Reviewed by</dt>
                    <dd>
                      {w.reviewedBy}, {date(w.reviewedAt)}
                    </dd>
                  </div>
                )}
              </dl>
              <dl className="facts">
                {w.lines.map((l) => {
                  const e = db.earnings.find((x) => x.id === l.earningId);
                  const r = e
                    ? db.referrals.find((x) => x.id === e.referralId)
                    : undefined;
                  return (
                    <div key={l.earningId}>
                      <dt>{company(earningCompany(db, l.earningId)).short}</dt>
                      <dd>
                        {naira(l.amount)} from{" "}
                        {r?.organisation || r?.clientName || "referral"}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
            <WithdrawalActions w={w} />
          </article>
        ))}
      </div>
    </>
  );
}
