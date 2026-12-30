import {
  balance,
  company,
  date,
  dateTime,
  naira,
  newestFirst,
  REFERRER_TYPE,
  type ReferrerStatus,
  type ReferrerType,
  setReferrerStatus,
  setReferrerType,
  visibleReferrals,
  visibleWithdrawals,
} from "@begi-paramount/domain";
import { useState } from "react";
import { Need } from "#/components/shell";
import {
  Empty,
  FormDialog,
  PageHead,
  ReferralPill,
  Section,
  Table,
  Two,
  WithdrawalPill,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";
import { ReferrerPill } from "./referrer-pill";

export function AdminReferrerDetailView({ id }: { id: string }) {
  return (
    <Need any={["referrers.view"]}>
      <One id={id} />
    </Need>
  );
}

function One({ id }: { id: string }) {
  const { db, user, may, run, notify } = useAdmin();
  const [ask, setAsk] = useState<ReferrerStatus | null>(null);
  const back = { href: "/admin/referrers", label: "Agents and referrers" };
  const r = db.referrers.find((x) => x.id === id);

  if (!r) {
    return (
      <>
        <PageHead title="Not found" back={back} />
        <Empty title="That person does not exist" />
      </>
    );
  }

  const reviewing = r.status === "pending" || r.status === "rejected";
  const set = (status: ReferrerStatus, done: string) => {
    const e = run((d) => setReferrerStatus(d, user.id, r.id, status), done);
    if (e) notify(e, true);
  };
  const b = balance(db, r.id);
  const referrals = newestFirst(
    visibleReferrals(db, user).filter((x) => x.referrerId === r.id),
  );
  const withdrawals = visibleWithdrawals(db, user)
    .filter((x) => x.referrerId === r.id)
    .reverse();
  const shared =
    r.bank &&
    db.referrers.filter(
      (x) => x.id !== r.id && x.bank?.accountNumber === r.bank?.accountNumber,
    );
  const history = db.audit
    .filter((a) => a.subject === r.name || a.actor === r.name)
    .slice(0, 10);

  return (
    <>
      <PageHead
        back={back}
        title={r.name}
        text={<ReferrerPill status={r.status} />}
        actions={
          reviewing
            ? may("referrers.approve") && (
                <>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      set("active", `${r.name} can now send referrals.`)
                    }
                  >
                    Approve
                  </button>
                  {r.status === "pending" && (
                    <button
                      type="button"
                      className="btn line"
                      data-danger
                      onClick={() => setAsk("rejected")}
                    >
                      Reject
                    </button>
                  )}
                </>
              )
            : may("referrers.edit") &&
              (r.status === "active" ? (
                <button
                  type="button"
                  className="btn line"
                  data-danger
                  onClick={() => setAsk("suspended")}
                >
                  Suspend
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => set("active", `${r.name} is active again.`)}
                >
                  Reactivate
                </button>
              ))
        }
      />
      <FormDialog
        open={!!ask}
        onClose={() => setAsk(null)}
        danger
        title={ask === "rejected" ? `Reject ${r.name}?` : `Suspend ${r.name}?`}
        confirm={ask === "rejected" ? "Reject account" : "Suspend account"}
        text={
          <p>
            {ask === "rejected"
              ? "They will not be able to send referrals. You can approve them later."
              : "They cannot send referrals or withdraw until you reactivate them. Their history is kept."}
          </p>
        }
        submit={() =>
          ask
            ? run(
                (d) => setReferrerStatus(d, user.id, r.id, ask),
                ask === "rejected"
                  ? `${r.name} rejected.`
                  : `${r.name} suspended.`,
              )
            : null
        }
      />
      {!!shared?.length && (
        <p className="note" data-tone="warn">
          The same bank account is used by{" "}
          {shared.map((x) => x.name).join(", ")}.
        </p>
      )}
      {may("withdrawals.view") && user.allCompanies && (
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
            <dt>Paid out</dt>
            <dd>{naira(b.withdrawn)}</dd>
          </div>
        </dl>
      )}
      <div className="cols">
        <div>
          {may("referrals.view") && (
            <Section title="Referrals">
              <Table
                label="Referrals"
                rows={referrals}
                href={(x) => `/admin/referrals/${x.id}`}
                empty={<Empty title="No referrals yet" />}
                cols={[
                  {
                    head: "Client",
                    cell: (x) => (
                      <Two
                        a={x.organisation || x.clientName}
                        b={company(x.companyId).short}
                      />
                    ),
                  },
                  { head: "Sent", cell: (x) => date(x.createdAt) },
                  {
                    head: "Stage",
                    cell: (x) => <ReferralPill r={x} flags />,
                  },
                ]}
              />
            </Section>
          )}
          {may("withdrawals.view") && (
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
                  { head: "Amount", num: true, cell: (w) => naira(w.amount) },
                  {
                    head: "Status",
                    cell: (w) => <WithdrawalPill status={w.status} />,
                  },
                ]}
              />
            </Section>
          )}
        </div>
        <div>
          <Section title="Details">
            <dl className="facts">
              <div>
                <dt>Type</dt>
                <dd>
                  {may("referrers.edit") ? (
                    <select
                      aria-label="Type"
                      value={r.type}
                      onChange={(e) => {
                        const x = run(
                          (d) =>
                            setReferrerType(
                              d,
                              user.id,
                              r.id,
                              e.target.value as ReferrerType,
                            ),
                          "Type changed.",
                        );
                        if (x) notify(x, true);
                      }}
                    >
                      {Object.entries(REFERRER_TYPE).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  ) : (
                    REFERRER_TYPE[r.type]
                  )}
                </dd>
              </div>
              {r.organisation && (
                <div>
                  <dt>Organisation</dt>
                  <dd>{r.organisation}</dd>
                </div>
              )}
              <div>
                <dt>Phone</dt>
                <dd>{r.phone}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{r.email}</dd>
              </div>
              <div>
                <dt>Referral code</dt>
                <dd>{r.code}</dd>
              </div>
              <div>
                <dt>Joined</dt>
                <dd>{date(r.createdAt)}</dd>
              </div>
              <div>
                <dt>Bank</dt>
                <dd>
                  {!r.bank ? (
                    "Not added yet"
                  ) : may("bank.view") ? (
                    <>
                      {r.bank.bankName}
                      <br />
                      {r.bank.accountNumber}
                      <br />
                      {r.bank.accountName}
                    </>
                  ) : (
                    "Added. You do not have access to bank details."
                  )}
                </dd>
              </div>
            </dl>
          </Section>
          {may("audit.view") && history.length > 0 && (
            <Section title="History">
              <ol className="trail">
                {history.map((a) => (
                  <li key={a.id}>
                    <strong>{a.action}</strong>
                    {a.detail && (
                      <span>
                        {a.detail}
                        <br />
                      </span>
                    )}
                    <small>
                      {a.actor}, {dateTime(a.at)}
                    </small>
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
