import { inScope } from "./permissions";
import type {
  AdminUser,
  CompanyId,
  Db,
  Earning,
  Referral,
  Withdrawal,
} from "./types";

export const DAY = 864e5;
const live = (w: Withdrawal) => w.status !== "rejected";

/** How much of an earning is already in a withdrawal that was not rejected. */
export const allocated = (
  db: Db,
  earningId: string,
  only?: Withdrawal["status"],
) =>
  db.withdrawals
    .filter((w) => (only ? w.status === only : live(w)))
    .flatMap((w) => w.lines)
    .filter((l) => l.earningId === earningId)
    .reduce((n, l) => n + l.amount, 0);

export interface Invoice {
  id: string;
  total: number;
  paid: number;
  received: number;
  commission: number;
}
/** A referral's invoices, oldest first, with how much of each the client has paid (basis points). Reversed payments do not count. */
export function invoicesOf(db: Db, referralId: string): Invoice[] {
  const out = new Map<string, Invoice>();
  for (const e of db.earnings.filter(
    (x) => x.referralId === referralId && !x.reversed,
  )) {
    const v = out.get(e.invoiceId) ?? {
      id: e.invoiceId,
      total: e.invoiceTotal,
      paid: 0,
      received: 0,
      commission: 0,
    };
    out.set(e.invoiceId, {
      ...v,
      paid: v.paid + e.percent,
      received: v.received + e.received,
      commission: v.commission + e.amount,
    });
  }
  return [...out.values()];
}
export const FULL = 10000;
/** The invoice the client has started paying but not finished. */
export const openInvoice = (db: Db, referralId: string) =>
  invoicesOf(db, referralId).find((v) => v.paid < FULL);
/** The latest payment, if it can still be reversed: its commission must not be in a withdrawal. */
export function reversible(db: Db, referralId: string): Earning | undefined {
  const last = db.earnings
    .filter((e) => e.referralId === referralId && !e.reversed)
    .at(-1);
  return last && !allocated(db, last.id) ? last : undefined;
}

export type EarningStatus =
  | "pending"
  | "available"
  | "requested"
  | "withdrawn"
  | "reversed";
export function earningStatus(
  db: Db,
  e: Earning,
  now = Date.now(),
): EarningStatus {
  if (e.reversed) return "reversed";
  if (allocated(db, e.id, "paid") >= e.amount) return "withdrawn";
  if (allocated(db, e.id) >= e.amount) return "requested";
  return Date.parse(e.availableAt) <= now ? "available" : "pending";
}

/** Every balance is worked out from earnings and withdrawals, never stored. */
export function balance(db: Db, referrerId: string, now = Date.now()) {
  const mine = db.earnings.filter(
    (e) => e.referrerId === referrerId && !e.reversed,
  );
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const w = db.withdrawals.filter((x) => x.referrerId === referrerId);
  return {
    pending: sum(
      mine.filter((e) => Date.parse(e.availableAt) > now).map((e) => e.amount),
    ),
    available:
      sum(
        mine
          .filter((e) => Date.parse(e.availableAt) <= now)
          .map((e) => e.amount),
      ) - sum(w.filter(live).map((x) => x.amount)),
    processing: sum(
      w
        .filter((x) => x.status === "requested" || x.status === "approved")
        .map((x) => x.amount),
    ),
    withdrawn: sum(w.filter((x) => x.status === "paid").map((x) => x.amount)),
  };
}

/** Takes an amount from the oldest available earnings first. */
export function allocate(
  db: Db,
  referrerId: string,
  amount: number,
  now = Date.now(),
) {
  const lines: Withdrawal["lines"] = [];
  let left = amount;
  for (const e of db.earnings
    .filter(
      (x) =>
        x.referrerId === referrerId &&
        !x.reversed &&
        Date.parse(x.availableAt) <= now,
    )
    .sort((a, b) => a.availableAt.localeCompare(b.availableAt))) {
    const take = Math.min(left, e.amount - allocated(db, e.id));
    if (take > 0) {
      lines.push({ earningId: e.id, amount: take });
      left -= take;
    }
    if (!left) break;
  }
  return left ? null : lines;
}

export const earningCompany = (db: Db, earningId: string): CompanyId => {
  const e = db.earnings.find((x) => x.id === earningId)!;
  return db.referrals.find((r) => r.id === e.referralId)!.companyId;
};
export const withdrawalCompanies = (db: Db, w: Withdrawal) => [
  ...new Set(w.lines.map((l) => earningCompany(db, l.earningId))),
];

export const visibleReferrals = (db: Db, u: AdminUser) =>
  db.referrals.filter((r) => inScope(u, r.companyId));
export const visibleWithdrawals = (db: Db, u: AdminUser) =>
  db.withdrawals.filter((w) =>
    withdrawalCompanies(db, w).some((c) => inScope(u, c)),
  );
export const isOpen = (r: Referral) =>
  !["paid", "lost", "not_eligible"].includes(r.status);
export const newestFirst = <T extends { createdAt: string }>(list: T[]) =>
  [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const lastEvent = (r: Referral) => r.events[r.events.length - 1];
