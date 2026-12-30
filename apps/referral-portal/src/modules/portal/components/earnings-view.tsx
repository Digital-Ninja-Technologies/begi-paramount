import {
  balance,
  company,
  date,
  earningStatus,
  FULL,
  naira,
  newestFirst,
  percent,
  withdrawalBlock,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  EarningPill,
  Empty,
  PageHead,
  Section,
  Table,
  Two,
  WithdrawalPill,
} from "#/components/ui";
import { useMe } from "#/lib/store";
import { WithdrawDialog } from "./withdraw-dialog";

export function EarningsView() {
  const { db, me } = useMe();
  const [open, setOpen] = useState(false);
  const b = balance(db, me.id);
  const block = withdrawalBlock(db, me);
  const earnings = newestFirst(
    db.earnings.filter((e) => e.referrerId === me.id),
  );
  const withdrawals = db.withdrawals
    .filter((w) => w.referrerId === me.id)
    .sort((x, y) => y.requestedAt.localeCompare(x.requestedAt));
  const ref = (id: string) => db.referrals.find((r) => r.id === id);

  return (
    <>
      <PageHead
        title="Earnings"
        actions={
          <button
            type="button"
            className="btn"
            disabled={!!block}
            onClick={() => setOpen(true)}
          >
            Withdraw
          </button>
        }
      />
      <dl className="figures">
        <div>
          <dt>Available</dt>
          <dd>{naira(b.available)}</dd>
        </div>
        <div>
          <dt>Pending</dt>
          <dd>{naira(b.pending)}</dd>
        </div>
        <div>
          <dt>In progress</dt>
          <dd>{naira(b.processing)}</dd>
        </div>
        <div>
          <dt>Paid to you</dt>
          <dd>{naira(b.withdrawn)}</dd>
        </div>
      </dl>
      {block && (
        <p className="note" style={{ marginTop: "1.25rem" }}>
          {block}{" "}
          {!me.bank && me.status === "active" && (
            <Link to="/portal/profile">Add bank details</Link>
          )}
        </p>
      )}
      <WithdrawDialog open={open} onClose={() => setOpen(false)} />
      <Section
        title="Commission earned"
        text={`Commission becomes available ${db.settings.holdingDays} days after the client pays.`}
      >
        <Table
          label="Commission earned"
          rows={earnings}
          href={(e) => `/portal/referrals/${e.referralId}`}
          empty={
            <Empty title="No commission yet">
              <p>
                You earn commission when a client you referred pays their
                invoice.
              </p>
            </Empty>
          }
          cols={[
            {
              head: "Client",
              cell: (e) => {
                const r = ref(e.referralId);
                return (
                  <Two
                    a={r?.organisation || r?.clientName || e.referralId}
                    b={r ? company(r.companyId).short : undefined}
                  />
                );
              },
            },
            { head: "Date paid", cell: (e) => date(e.createdAt) },
            {
              head: "Client paid",
              num: true,
              cell: (e) => (
                <Two
                  a={naira(e.received)}
                  b={
                    e.percent < FULL
                      ? `${percent(e.percent)} of the invoice`
                      : undefined
                  }
                />
              ),
            },
            {
              head: "Commission",
              num: true,
              cell: (e) => <strong>{naira(e.amount)}</strong>,
            },
            {
              head: "Status",
              cell: (e) => {
                const s = earningStatus(db, e);
                return s === "pending" ? (
                  <Two
                    a={<EarningPill status={s} />}
                    b={`Until ${date(e.availableAt)}`}
                  />
                ) : (
                  <EarningPill status={s} />
                );
              },
            },
          ]}
        />
      </Section>
      <Section title="Withdrawals">
        <Table
          label="Withdrawals"
          rows={withdrawals}
          empty={<Empty title="No withdrawals yet" />}
          cols={[
            {
              head: "Request",
              cell: (w) => <Two a={w.id} b={date(w.requestedAt)} />,
            },
            {
              head: "Amount",
              num: true,
              cell: (w) => <strong>{naira(w.amount)}</strong>,
            },
            {
              head: "Status",
              cell: (w) => <WithdrawalPill status={w.status} />,
            },
            {
              head: "Details",
              cell: (w) =>
                w.status === "paid" ? (
                  <Two
                    a={`Reference ${w.paidReference}`}
                    b={w.paidAt ? `Paid ${date(w.paidAt)}` : undefined}
                  />
                ) : (
                  (w.rejectReason ??
                  (w.status === "approved"
                    ? "Payment is on its way"
                    : "Finance is checking it"))
                ),
            },
          ]}
        />
      </Section>
    </>
  );
}
