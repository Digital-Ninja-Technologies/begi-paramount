import { allocated } from "./select";
import type { CompanyId, Db, Referral } from "./types";

const WON = ["won", "part_paid", "paid"];
/** Figures for a set of referrals. "Sent" and "won" count referrals sent in the period; money counts by the date it moved. */
export function results(
  db: Db,
  referrals: Referral[],
  since: number,
  until = Infinity,
) {
  const inside = (iso: string) => {
    const t = Date.parse(iso);
    return t >= since && t < until;
  };
  const ids = new Map(referrals.map((r) => [r.id, r]));
  const all = db.earnings.filter((e) => ids.has(e.referralId) && !e.reversed);
  const earned = all.filter((e) => inside(e.createdAt));
  const sent = referrals.filter((r) => inside(r.createdAt));
  const earningIds = new Set(all.map((e) => e.id));
  const paidOut = db.withdrawals
    .filter((w) => w.status === "paid" && inside(w.paidAt!))
    .flatMap((w) => w.lines)
    .filter((l) => earningIds.has(l.earningId))
    .reduce((n, l) => n + l.amount, 0);
  const revenue = (list: typeof earned) =>
    list.reduce((n, e) => n + e.received, 0);
  return {
    sent: sent.length,
    won: sent.filter((r) => WON.includes(r.status)).length,
    people: new Set(sent.map((r) => r.referrerId)).size,
    payments: earned.length,
    revenue: revenue(earned),
    commission: earned.reduce((n, e) => n + e.amount, 0),
    owed: all.reduce((n, e) => n + e.amount - allocated(db, e.id, "paid"), 0),
    paidOut,
    byCompany: [...new Set(referrals.map((r) => r.companyId))]
      .map((id: CompanyId) => ({
        id,
        sent: sent.filter((r) => r.companyId === id).length,
        won: sent.filter((r) => r.companyId === id && WON.includes(r.status))
          .length,
        revenue: revenue(
          earned.filter((e) => ids.get(e.referralId)!.companyId === id),
        ),
      }))
      .sort((a, b) => b.revenue - a.revenue),
  };
}
/** Commission earned in each of the last six calendar months. */
export function monthly(db: Db, referrals: Referral[], now = new Date()) {
  const ids = new Set(referrals.map((r) => r.id));
  return Array.from({ length: 6 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1),
      end = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1);
    const value = db.earnings
      .filter(
        (e) =>
          ids.has(e.referralId) &&
          !e.reversed &&
          new Date(e.createdAt) >= start &&
          new Date(e.createdAt) < end,
      )
      .reduce((n, e) => n + e.amount, 0);
    return {
      label: start.toLocaleDateString("en-GB", { month: "short" }),
      long: start.toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      }),
      value,
      start,
      end,
    };
  });
}
