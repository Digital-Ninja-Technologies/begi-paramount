import {
  balance,
  lastEvent,
  naira,
  withdrawalBlock,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { useState } from "react";
import { Empty, PageHead, Section, Table } from "#/components/ui";
import { useMe } from "#/lib/store";
import { referralCols } from "./referral-cols";
import { ShareLinks } from "./share-links";
import { WithdrawDialog } from "./withdraw-dialog";

export function PortalDashboardView() {
  const { db, me } = useMe();
  const [open, setOpen] = useState(false);
  const mine = db.referrals.filter((r) => r.referrerId === me.id);
  const b = balance(db, me.id);
  const block = withdrawalBlock(db, me);
  const stages = [
    {
      id: "submitted" as const,
      label: "Submitted",
      n: mine.filter((r) => r.status === "submitted").length,
    },
    {
      id: "progress" as const,
      label: "In progress",
      n: mine.filter((r) =>
        ["contacted", "inspection", "quoted"].includes(r.status),
      ).length,
    },
    {
      id: "won" as const,
      label: "Won, waiting for payment",
      n: mine.filter((r) => ["won", "part_paid"].includes(r.status)).length,
    },
    {
      id: "paid" as const,
      label: "Client paid",
      n: mine.filter((r) => r.status === "paid").length,
    },
  ];
  const recent = [...mine]
    .sort((x, y) => lastEvent(y).at.localeCompare(lastEvent(x).at))
    .slice(0, 5);
  const first = me.name.split(" ")[0];

  if (me.status !== "active") {
    return (
      <>
        <PageHead title={`Hello, ${first}`} />
        <Empty
          title={
            me.status === "pending"
              ? "Your account is being checked"
              : me.status === "rejected"
                ? "Your account was not approved"
                : "Your account is suspended"
          }
        >
          <p>
            {me.status === "pending"
              ? "Begi reviews every new account. You can send referrals as soon as yours is approved."
              : "Contact Begi if you think this is a mistake. Your past referrals and earnings are kept."}
          </p>
          <Link to="/portal/help">Read how referrals work</Link>
        </Empty>
      </>
    );
  }

  return (
    <>
      <PageHead
        title={`Hello, ${first}`}
        actions={
          <Link className="btn" to="/portal/refer">
            <Send size={18} aria-hidden />
            Refer a client
          </Link>
        }
      />
      <div className="money">
        <div>
          <p>Available to withdraw</p>
          <span className="big">{naira(b.available)}</span>
          <button
            type="button"
            className="btn"
            disabled={!!block}
            onClick={() => setOpen(true)}
          >
            Withdraw
          </button>
          {block && (
            <p className="why">
              {block}{" "}
              {!me.bank && (
                <Link to="/portal/profile" style={{ color: "#fff" }}>
                  Add bank details
                </Link>
              )}
            </p>
          )}
        </div>
        <dl>
          <div>
            <dt>Pending, in the holding period</dt>
            <dd>{naira(b.pending)}</dd>
          </div>
          <div>
            <dt>Withdrawal in progress</dt>
            <dd>{naira(b.processing)}</dd>
          </div>
          <div>
            <dt>Paid to you so far</dt>
            <dd>{naira(b.withdrawn)}</dd>
          </div>
        </dl>
      </div>
      <WithdrawDialog open={open} onClose={() => setOpen(false)} />

      <Section title="Where your referrals are">
        <ul className="stages">
          {stages.map((s) => (
            <li key={s.id}>
              <Link to="/portal/referrals" search={{ stage: s.id }}>
                <strong>{s.n}</strong>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section
        title="Latest updates"
        actions={
          mine.length > 0 && (
            <Link to="/portal/referrals">See all referrals</Link>
          )
        }
      >
        <Table
          label="Latest updates"
          rows={recent}
          cols={referralCols}
          href={(r) => `/portal/referrals/${r.id}`}
          empty={
            <Empty title="No referrals yet">
              <p>Send your first client and follow their progress here.</p>
              <Link className="btn" to="/portal/refer">
                Refer a client
              </Link>
            </Empty>
          }
        />
      </Section>
      <Section
        title="Your referral links"
        text={`Anyone who enquires within ${db.settings.attributionDays} days of opening your link counts as your referral.`}
      >
        <ShareLinks />
      </Section>
    </>
  );
}
