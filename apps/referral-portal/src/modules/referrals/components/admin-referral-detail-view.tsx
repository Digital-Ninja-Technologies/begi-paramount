import {
  COMPANIES,
  type CommissionRule,
  type CompanyId,
  company,
  date,
  day,
  FULL,
  naira,
  openInvoice,
  partPayment,
  percent,
  REFERRAL_STATUS,
  type ReferralStatus,
  reassignReferral,
  recordPayment,
  resolveFlag,
  reversePayment,
  reversible,
  ruleFor,
  setCommission,
  setReferralStatus,
  termsFor,
  toBasisPoints,
  toKobo,
  visibleReferrals,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Payments, readCommission, termsText } from "#/components/commission";
import { Need } from "#/components/shell";
import { Trail } from "#/components/trail";
import {
  Empty,
  Field,
  FormDialog,
  PageHead,
  ReferralPill,
  Section,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";

export function AdminReferralDetailView({ id }: { id: string }) {
  return (
    <Need any={["referrals.view"]}>
      <One id={id} />
    </Need>
  );
}

function One({ id }: { id: string }) {
  const { db, user, may, run, notify, covers } = useAdmin();
  const [ask, setAsk] = useState<
    "stage" | "pay" | "reverse" | "commission" | "reject" | "move" | null
  >(null);
  const [stage, setStage] = useState<ReferralStatus>("contacted");
  const [invoice, setInvoice] = useState("");
  const [share, setShare] = useState("");
  const [type, setType] = useState<CommissionRule["type"]>("percentage");
  const [to, setTo] = useState<CompanyId | "">("");

  const back = { href: "/admin/referrals", label: "Referrals" };
  const r = visibleReferrals(db, user).find((x) => x.id === id);
  if (!r) {
    return (
      <>
        <PageHead title="Referral not found" back={back} />
        <Empty title="It does not exist, or belongs to a company you do not cover" />
      </>
    );
  }

  const c = company(r.companyId);
  const agent = db.referrers.find((x) => x.id === r.referrerId);
  const payments = db.earnings.filter((e) => e.referralId === r.id);
  const started = payments.some((e) => !e.reversed);
  const terms = termsFor(db, r);
  const rule = ruleFor(db, r);
  const open = openInvoice(db, r.id);
  const last = reversible(db, r.id);
  const stages = [
    ...c.stages.filter((s) => s !== "paid"),
    "lost",
    "not_eligible",
  ].filter((s) => s !== r.status) as ReferralStatus[];
  const others = COMPANIES.filter(
    (x) =>
      x.id !== r.companyId &&
      covers(x.id) &&
      db.settings.activeCompanies.includes(x.id),
  );
  const edit =
    may("referrals.edit") &&
    !r.flag &&
    !["part_paid", "paid"].includes(r.status);
  const payable =
    may("invoices.record") &&
    (["won", "part_paid"].includes(r.status) ||
      (r.status === "paid" && !!terms?.months));
  const settable =
    may("rules.create") &&
    !started &&
    !["lost", "not_eligible"].includes(r.status);
  const match = r.flag?.match(/BR-\d+/)?.[0];
  const total = open?.total ?? toKobo(invoice);
  const paid = toBasisPoints(share);
  const close = () => setAsk(null);
  const adds =
    terms && total && paid && paid <= FULL && paid > (open?.paid ?? 0)
      ? partPayment(terms, total, paid, open)
      : null;

  return (
    <>
      <PageHead
        back={back}
        title={r.organisation || r.clientName}
        text={`${r.id}, sent ${date(r.createdAt)} by ${agent?.name ?? "Unknown"}`}
        actions={
          <>
            {payable && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setInvoice("");
                  setShare("");
                  setAsk("pay");
                }}
              >
                Record client payment
              </button>
            )}
            {edit && (
              <button
                type="button"
                className={`btn${payable ? " line" : ""}`}
                onClick={() => {
                  setStage(
                    stages[Math.max(0, c.stages.indexOf(r.status))] ??
                      stages[0],
                  );
                  setAsk("stage");
                }}
              >
                Update stage
              </button>
            )}
            {edit && r.status !== "won" && others.length > 0 && (
              <button
                type="button"
                className="btn line"
                onClick={() => {
                  setTo("");
                  setAsk("move");
                }}
              >
                Move to another company
              </button>
            )}
          </>
        }
      />
      {r.flag && (
        <div className="note stack" data-tone="warn">
          <div>
            <strong>Check this referral before it goes further.</strong>
            <br />
            {r.flag}{" "}
            {match && covers(r.companyId) && (
              <Link to="/admin/referrals/$id" params={{ id: match }}>
                Open {match}
              </Link>
            )}
          </div>
          {may("referrals.approve") && (
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const e = run(
                    (d) => resolveFlag(d, user.id, r.id, true),
                    "Flag cleared. The referral can go ahead.",
                  );
                  if (e) notify(e, true);
                }}
              >
                Clear flag and accept
              </button>
              <button
                type="button"
                className="btn line"
                data-danger
                onClick={() => setAsk("reject")}
              >
                Mark not eligible
              </button>
            </div>
          )}
        </div>
      )}
      <div className="cols">
        <Section title="Progress" actions={<ReferralPill r={r} flags />}>
          <Trail r={r} />
        </Section>
        <div>
          <Section title="Details">
            <dl className="facts">
              <div>
                <dt>Client</dt>
                <dd>{r.clientName}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{r.phone}</dd>
              </div>
              {r.email && (
                <div>
                  <dt>Email</dt>
                  <dd>{r.email}</dd>
                </div>
              )}
              <div>
                <dt>Company</dt>
                <dd>{c.name}</dd>
              </div>
              <div>
                <dt>{c.serviceLabel}</dt>
                <dd>{r.service}</dd>
              </div>
              {r.estimatedValue && (
                <div>
                  <dt>Estimated value</dt>
                  <dd>{naira(r.estimatedValue)}</dd>
                </div>
              )}
              {r.notes && (
                <div>
                  <dt>Description</dt>
                  <dd>{r.notes}</dd>
                </div>
              )}
              {r.documents.length > 0 && (
                <div>
                  <dt>Documents</dt>
                  <dd>{r.documents.join(", ")}</dd>
                </div>
              )}
              <div>
                <dt>Sent by</dt>
                <dd>
                  {agent && may("referrers.view") ? (
                    <Link to="/admin/referrers/$id" params={{ id: agent.id }}>
                      {agent.name}
                    </Link>
                  ) : (
                    (agent?.name ?? "Unknown")
                  )}
                  {r.source === "link" ? ", through their link" : ""}
                </dd>
              </div>
            </dl>
          </Section>
          <Section
            title="Commission"
            actions={
              settable && (
                <button
                  type="button"
                  className="btn line"
                  onClick={() => {
                    setType(terms?.type ?? "percentage");
                    setAsk("commission");
                  }}
                >
                  Set commission
                </button>
              )
            }
          >
            <p className="muted" style={{ marginBottom: "0.75rem" }}>
              {terms ? termsText(terms) : "No commission is set."}
              {r.commission && ". Set for this referral only."}
            </p>
            {payments.length > 0 ? (
              <Payments db={db} r={r} />
            ) : (
              <p>
                None earned yet. It is added when a client payment is recorded.
              </p>
            )}
            {may("invoices.record") && last && (
              <button
                type="button"
                className="link-btn"
                style={{ marginTop: "0.75rem" }}
                onClick={() => setAsk("reverse")}
              >
                Reverse the last payment
              </button>
            )}
          </Section>
        </div>
      </div>

      <FormDialog
        open={ask === "stage"}
        onClose={close}
        title="Update stage"
        confirm="Update stage"
        submit={(f) =>
          run(
            (d) =>
              setReferralStatus(
                d,
                user.id,
                r.id,
                stage,
                String(f.get("note") ?? ""),
              ),
            `Stage changed to ${REFERRAL_STATUS[stage].label.toLowerCase()}.`,
          )
        }
      >
        <Field label="New stage" hint={REFERRAL_STATUS[stage].help}>
          {(p) => (
            <select
              {...p}
              value={stage}
              onChange={(e) => setStage(e.target.value as ReferralStatus)}
            >
              {stages.map((s) => (
                <option key={s} value={s}>
                  {REFERRAL_STATUS[s].label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field
          label={
            stage === "lost" || stage === "not_eligible"
              ? "Reason"
              : "Note (optional)"
          }
          hint={`${agent?.name ?? "The agent"} will see this.`}
        >
          {(p) => <textarea {...p} name="note" placeholder="What happened?" />}
        </Field>
      </FormDialog>

      <FormDialog
        open={ask === "pay"}
        onClose={close}
        title="Record client payment"
        confirm="Record payment"
        text={
          open ? (
            <p>
              The client has paid {percent(open.paid)} of the{" "}
              {naira(open.total)} invoice so far.
            </p>
          ) : (
            <p>
              Do this only when the client has paid. It adds commission for the
              agent.
            </p>
          )
        }
        submit={(f) => {
          if (!total) {
            return "Enter the invoice total as a number, such as 1,200,000.";
          }
          if (!paid) return "Enter the percentage as a number, such as 50.";
          return run(
            (d) =>
              recordPayment(d, user.id, r.id, {
                invoiceTotal: total,
                paid,
                paidOn: String(f.get("paidOn")),
              }),
            "Payment recorded and commission added.",
          );
        }}
      >
        {!open && (
          <Field label="Invoice total in naira">
            {(p) => (
              <input
                {...p}
                inputMode="decimal"
                placeholder="1,200,000"
                value={invoice}
                onChange={(e) => setInvoice(e.target.value)}
              />
            )}
          </Field>
        )}
        <Field
          label="Percentage of the invoice paid so far"
          hint="100 if it is paid in full. Include earlier payments."
        >
          {(p) => (
            <input
              {...p}
              inputMode="decimal"
              placeholder={open ? "100" : "50"}
              value={share}
              onChange={(e) => setShare(e.target.value)}
            />
          )}
        </Field>
        <Field label="Date the client paid">
          {(p) => (
            <input
              {...p}
              type="date"
              name="paidOn"
              defaultValue={day()}
              min={day(r.createdAt)}
              max={day()}
            />
          )}
        </Field>
        {adds && (
          <p className="note" role="status">
            This payment is {naira(adds.received)}. {agent?.name ?? "The agent"}{" "}
            earns {naira(adds.commission)}.
          </p>
        )}
      </FormDialog>

      <FormDialog
        open={ask === "reverse"}
        onClose={close}
        danger
        title="Reverse the last payment?"
        confirm="Reverse payment"
        text={
          last && (
            <p>
              Use this for a refund or a mistake. It takes back the{" "}
              {naira(last.amount)} commission from the {naira(last.received)}{" "}
              paid on {date(last.createdAt)}.
            </p>
          )
        }
        submit={(f) =>
          run(
            (d) =>
              reversePayment(d, user.id, r.id, String(f.get("reason") ?? "")),
            "Payment reversed.",
          )
        }
      >
        <Field
          label="Reason"
          hint={`${agent?.name ?? "The agent"} will see this.`}
        >
          {(p) => (
            <textarea {...p} name="reason" placeholder="Why it is reversed" />
          )}
        </Field>
      </FormDialog>

      <FormDialog
        open={ask === "commission"}
        onClose={close}
        title="Set commission"
        confirm="Save commission"
        text={
          <p>
            This changes only this referral. {agent?.name ?? "The agent"} will
            see it.
            {rule && ` The usual ${c.short} commission is ${termsText(rule)}.`}
          </p>
        }
        submit={(f) => {
          if (f.has("usual")) {
            return run(
              (d) => setCommission(d, user.id, r.id, null),
              "Back to the usual commission.",
            );
          }
          const input = readCommission(f, type);
          return typeof input === "string"
            ? input
            : run(
                (d) => setCommission(d, user.id, r.id, input),
                "Commission saved.",
              );
        }}
      >
        <Field label="Type">
          {(p) => (
            <select
              {...p}
              value={type}
              onChange={(e) =>
                setType(e.target.value as CommissionRule["type"])
              }
            >
              <option value="percentage">Percentage of the invoice</option>
              <option value="fixed">Fixed amount</option>
            </select>
          )}
        </Field>
        <Field label={type === "fixed" ? "Amount in naira" : "Percentage"}>
          {(p) => (
            <input
              {...p}
              key={type}
              name="value"
              inputMode="decimal"
              placeholder={type === "fixed" ? "50,000" : "2.5"}
              defaultValue={terms?.type === type ? terms.value / 100 : ""}
            />
          )}
        </Field>
        <Field label="Limit per invoice in naira (optional)">
          {(p) => (
            <input
              {...p}
              name="cap"
              inputMode="decimal"
              placeholder="1,000,000"
              defaultValue={terms?.cap ? terms.cap / 100 : ""}
            />
          )}
        </Field>
        {r.commission && rule && (
          <label className="check">
            <input type="checkbox" name="usual" />
            <span>Go back to the usual commission instead</span>
          </label>
        )}
      </FormDialog>

      <FormDialog
        open={ask === "reject"}
        onClose={close}
        danger
        title="Mark as not eligible?"
        confirm="Mark not eligible"
        text={<p>It will not earn commission. Nothing is deleted.</p>}
        submit={(f) =>
          run(
            (d) =>
              resolveFlag(
                d,
                user.id,
                r.id,
                false,
                String(f.get("reason") ?? ""),
              ),
            "Marked as not eligible.",
          )
        }
      >
        <Field
          label="Reason"
          hint={`${agent?.name ?? "The agent"} will see this.`}
        >
          {(p) => (
            <textarea
              {...p}
              name="reason"
              placeholder="Why it cannot earn commission"
            />
          )}
        </Field>
      </FormDialog>

      <FormDialog
        open={ask === "move"}
        onClose={close}
        title="Move to another company"
        confirm="Move referral"
        text={
          <p>
            It starts again as submitted, under the new company’s commission
            rule.
          </p>
        }
        submit={(f) =>
          to
            ? run(
                (d) =>
                  reassignReferral(
                    d,
                    user.id,
                    r.id,
                    to,
                    String(f.get("service") ?? ""),
                  ),
                `Moved to ${company(to).short}.`,
              )
            : "Choose a company."
        }
      >
        <Field label="Company">
          {(p) => (
            <select
              {...p}
              value={to}
              onChange={(e) => setTo(e.target.value as CompanyId)}
            >
              <option value="" disabled>
                Choose one
              </option>
              {others.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        {to && (
          <Field label={company(to).serviceLabel}>
            {(p) => (
              <select {...p} key={to} name="service" defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                {company(to).services.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </Field>
        )}
      </FormDialog>
    </>
  );
}
