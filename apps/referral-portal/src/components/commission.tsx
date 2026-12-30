import {
  type CommissionRule,
  type Db,
  date,
  earningStatus,
  FULL,
  invoicesOf,
  naira,
  percent,
  type Referral,
  ruleText,
  toBasisPoints,
  toKobo,
} from "@begi-paramount/domain";
import type { CSSProperties } from "react";
import { EarningPill } from "./ui";

type Kind = CommissionRule["type"];

/** Reads the type, value and limit fields of a commission form; returns a message when one is wrong. */
export function readCommission(
  f: FormData,
  type: Kind,
): string | { type: Kind; value: number; cap?: number } {
  const text = (k: string) => String(f.get(k) ?? "").trim();
  const value =
    type === "fixed" ? toKobo(text("value")) : toBasisPoints(text("value"));
  const cap = text("cap") ? toKobo(text("cap")) : undefined;
  if (!value) {
    return type === "fixed"
      ? "Enter the amount as a number, such as 50,000."
      : "Enter the percentage as a number, such as 2.5.";
  }
  if (cap === null) return "Enter the limit as a number, or leave it empty.";
  return { type, value, cap };
}

export const termsText = (
  t: Pick<CommissionRule, "type" | "value" | "cap" | "months">,
) =>
  `${ruleText(t)} ${t.type === "percentage" ? "of" : "on"} ${t.months ? `each invoice for ${t.months} months` : "the first invoice"}${t.cap ? `, up to ${naira(t.cap)}` : ""}`;

/** How much of each invoice the client has paid, then every payment with its commission. */
export function Payments({ db, r }: { db: Db; r: Referral }) {
  const payments = db.earnings.filter((e) => e.referralId === r.id);
  return (
    <>
      {invoicesOf(db, r.id).map((v) => (
        <div key={v.id} className="meter">
          <span>Client has paid {percent(v.paid)}</span>
          <strong>{naira(v.received)}</strong>
          <i style={{ "--w": `${(v.paid / FULL) * 100}%` } as CSSProperties} />
          <small>of the {naira(v.total)} invoice</small>
        </div>
      ))}
      <dl className="facts payments">
        {payments.map((e) => {
          const s = earningStatus(db, e);
          return (
            <div key={e.id}>
              <dt>
                {date(e.createdAt)}
                <br />
                <small>{naira(e.received)} paid</small>
              </dt>
              <dd>
                <strong>{naira(e.amount)}</strong> commission{" "}
                <EarningPill status={s} />
                {s === "pending" && (
                  <>
                    <br />
                    <small className="muted">
                      Available on {date(e.availableAt)}
                    </small>
                  </>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
