import { expect, test } from "vitest";
import type { NewReferral } from "../src/actions";
import * as act from "../src/actions";
import { csv, day, naira, toBasisPoints, toKobo } from "../src/format";
import { seed } from "../src/seed";
import {
  allocated,
  balance,
  DAY,
  earningStatus,
  invoicesOf,
} from "../src/select";

const lead: NewReferral = {
  companyId: "paramount",
  clientName: "Test Client",
  organisation: "Test Org",
  phone: "0800 999 9999",
  email: "client@test.example.com",
  service: "Procurement & General Supply",
  estimatedValue: 100_00,
  notes: "",
  documents: [],
  consent: true,
};

const pay = (paid: number, invoiceTotal?: number, paidOn = day()) => ({
  paid,
  invoiceTotal,
  paidOn,
});
const won = (db = seed()) => {
  const next = act.addReferral(db, "R1", lead),
    id = next.referrals.at(-1)!.id;
  return { id, db: act.setReferralStatus(next, "U2", id, "won") };
};

test("sample balances add up and no earning is spent twice", () => {
  const db = seed();
  for (const r of db.referrers) {
    const b = balance(db, r.id);
    const earned = db.earnings
      .filter((e) => e.referrerId === r.id)
      .reduce((n, e) => n + e.amount, 0);
    expect(b.available).toBeGreaterThanOrEqual(0);
    expect(b.pending + b.available + b.processing + b.withdrawn).toBe(earned);
  }
  for (const e of db.earnings)
    expect(allocated(db, e.id)).toBeLessThanOrEqual(e.amount);
  for (const w of db.withdrawals)
    expect(w.lines.reduce((n, l) => n + l.amount, 0)).toBe(w.amount);
});
test("commission starts only when the client pays, then waits for the holding period", () => {
  let db = act.addReferral(seed(), "R1", lead);
  const id = db.referrals.at(-1)!.id;
  expect(() =>
    act.recordPayment(db, "U4", id, pay(10000, 1_000_000_00)),
  ).toThrow(/won/);
  expect(() => act.setReferralStatus(db, "U2", id, "paid")).toThrow(/Record/);
  db = act.setReferralStatus(db, "U2", id, "won");
  const before = balance(db, "R1");
  db = act.recordPayment(db, "U4", id, pay(10000, 1_000_000_00));
  const e = db.earnings.at(-1)!;
  expect(e.amount).toBe(20_000_00);
  expect(earningStatus(db, e)).toBe("pending");
  expect(earningStatus(db, e, Date.now() + 15 * DAY)).toBe("available");
  expect(balance(db, "R1").available).toBe(before.available);
  expect(balance(db, "R1").pending).toBe(before.pending + 20_000_00);
  expect(() =>
    act.recordPayment(db, "U4", id, pay(10000, 1_000_000_00)),
  ).toThrow(/first invoice/);
});
test("part payments earn commission in proportion and add up exactly", () => {
  let { db, id } = won();
  const total = 999_999_99,
    status = () => db.referrals.find((r) => r.id === id)!.status;
  for (const [paid, stage] of [
    [3333, "part_paid"],
    [6667, "part_paid"],
    [10000, "paid"],
  ] as const) {
    db = act.recordPayment(db, "U4", id, pay(paid, total));
    expect(status()).toBe(stage);
  }
  const [invoice] = invoicesOf(db, id);
  expect(invoice).toMatchObject({
    total,
    paid: 10000,
    received: total,
    commission: act.commissionOn(act.ruleFor(db, db.referrals.at(-1)!)!, total),
  });
  expect(
    db.earnings.filter((e) => e.referralId === id).map((e) => e.percent),
  ).toEqual([3333, 3334, 3333]);
});
test("a limit and very large invoices are shared out exactly", () => {
  let { db, id } = won();
  db = act.recordPayment(db, "U4", id, pay(5000, 90_000_000_000_00));
  expect(db.earnings.at(-1)).toMatchObject({
    received: 45_000_000_000_00,
    amount: 1_000_000_00,
  });
});
test("payment dates and percentages are checked", () => {
  let { db, id } = won();
  const bad = (p: act.Payment) => () => act.recordPayment(db, "U4", id, p);
  expect(bad(pay(5000))).toThrow(/invoice total/);
  expect(bad(pay(10100, 100_00))).toThrow(/between/);
  expect(bad(pay(5000, 100_00, day(Date.now() + 2 * DAY)))).toThrow(/future/);
  expect(bad(pay(5000, 100_00, day(Date.now() - 2 * DAY)))).toThrow(
    /before the referral/,
  );
  expect(() => act.recordPayment(db, "U2", id, pay(5000, 100_00))).toThrow(
    /permission/,
  );
  db = act.recordPayment(db, "U4", id, pay(5000, 100_00));
  expect(bad(pay(5000))).toThrow(/already paid 50%/);
  expect(() => act.setReferralStatus(db, "U2", id, "lost")).toThrow(
    /started paying/,
  );
});
test("the holding period runs from the day the client paid", () => {
  let db = seed();
  const id = "BR-118",
    sent = Date.now() - 20 * DAY;
  db = act.recordPayment(db, "U4", id, pay(10000, 10_000_000_00, day(sent)));
  const e = db.earnings.at(-1)!;
  expect(day(e.createdAt)).toBe(day(sent));
  expect(e.amount).toBe(150_000_00);
  expect(earningStatus(db, e)).toBe("available");
});
test("a reversed payment takes its commission back, unless it is in a withdrawal", () => {
  let { db, id } = won();
  const before = balance(db, "R1");
  db = act.recordPayment(db, "U4", id, pay(5000, 1_000_000_00));
  db = act.recordPayment(db, "U4", id, pay(10000));
  expect(() => act.reversePayment(db, "U4", id, " ")).toThrow(/reason/);
  db = act.reversePayment(db, "U4", id, "Bounced");
  expect(db.referrals.at(-1)!.status).toBe("part_paid");
  db = act.reversePayment(db, "U4", id, "Bounced");
  expect(db.referrals.at(-1)!.status).toBe("won");
  expect(balance(db, "R1")).toEqual(before);
  const spent = db.withdrawals.find((w) => w.status === "paid")!.lines[0]
    .earningId;
  expect(() =>
    act.reversePayment(
      db,
      "U4",
      db.earnings.find((e) => e.id === spent)!.referralId,
      "x",
    ),
  ).toThrow(/withdrawal/);
});
test("an admin can set the commission on one referral until the client starts paying", () => {
  let { db, id } = won();
  expect(() =>
    act.setCommission(db, "U4", id, { type: "percentage", value: 500 }),
  ).toThrow(/permission/);
  db = act.setCommission(db, "U1", id, { type: "percentage", value: 500 });
  expect(db.audit.at(-1)!.action + db.audit[0].action).toMatch(
    /Set the commission/,
  );
  db = act.recordPayment(db, "U4", id, pay(5000, 1_000_000_00));
  expect(db.earnings.at(-1)!.amount).toBe(25_000_00);
  expect(() => act.setCommission(db, "U1", id, null)).toThrow(/starts paying/);
});
test("caps, fixed amounts and service rules", () => {
  const db = seed(),
    rule = (id: string) => db.rules.find((r) => r.id === id)!;
  expect(act.commissionOn(rule("CR1"), 500_000_000_00)).toBe(2_000_000_00);
  expect(act.commissionOn(rule("CR5"), 3_000_000_00)).toBe(50_000_00);
  expect(
    act.ruleFor(db, {
      companyId: "paramount",
      service: "Fleet Management & Mobility Solutions",
      createdAt: new Date().toISOString(),
    })!.id,
  ).toBe("CR2");
});
test("a new rule leaves earlier referrals on the old one", async () => {
  let db = act.addReferral(seed(), "R1", lead);
  const early = db.referrals.at(-1)!;
  await new Promise((r) => setTimeout(r, 5));
  db = act.addRule(db, "U1", {
    companyId: "paramount",
    type: "percentage",
    value: 900,
    months: 0,
  });
  expect(act.ruleFor(db, early)!.id).toBe("CR1");
  await new Promise((r) => setTimeout(r, 5));
  expect(
    act.ruleFor(db, { ...early, createdAt: new Date().toISOString() })!.value,
  ).toBe(900);
});
test("withdrawals: limits, one at a time, review, then paid", () => {
  let db = seed();
  const { available } = balance(db, "R1");
  expect(() => act.requestWithdrawal(db, "R1", available + 1)).toThrow(
    /more than/,
  );
  expect(() => act.requestWithdrawal(db, "R1", 100)).toThrow(/smallest/);
  db = act.requestWithdrawal(db, "R1", available);
  const id = db.withdrawals.at(-1)!.id;
  expect(balance(db, "R1").available).toBe(0);
  expect(() => act.requestWithdrawal(db, "R1", available)).toThrow(
    /in progress/,
  );
  expect(() => act.markPaid(db, "U4", id, "X")).toThrow(/approved/);
  expect(() => act.reviewWithdrawal(db, "U2", id, true)).toThrow(/permission/);
  expect(() => act.reviewWithdrawal(db, "U4", id, false, " ")).toThrow(
    /reason/,
  );
  expect(
    balance(act.reviewWithdrawal(db, "U4", id, false, "Wrong account"), "R1")
      .available,
  ).toBe(available);
  db = act.markPaid(act.reviewWithdrawal(db, "U4", id, true), "U4", id, "REF1");
  expect(db.withdrawals.at(-1)!.status).toBe("paid");
});
test("changing bank details pauses withdrawals", () => {
  const db = act.saveBank(seed(), "R1", {
    bankName: "Sample Bank",
    accountNumber: "0000000001",
    accountName: "Amaka Obi",
  });
  expect(() => act.requestWithdrawal(db, "R1", 20_000_00)).toThrow(/48 hours/);
});
test("someone who covers one company cannot approve money from another", () => {
  let db = seed();
  const u5 = db.users.find((u) => u.id === "U5")!;
  db = act.saveUser(db, "U1", {
    ...u5,
    companyIds: ["bfm"],
    permissions: ["withdrawals.view", "withdrawals.approve"],
  });
  expect(() => act.reviewWithdrawal(db, "U5", "WD-107", true)).toThrow(
    /do not cover/,
  );
});
test("duplicates are flagged, self-referrals and unapproved accounts are refused", () => {
  let db = act.addReferral(seed(), "R1", lead);
  db = act.addReferral(db, "R2", {
    ...lead,
    clientName: "Other",
    organisation: "",
    email: "",
    phone: "+234 800 999 9999",
  });
  expect(db.referrals.at(-1)!.flag).toMatch(/Same phone/);
  expect(() =>
    act.setReferralStatus(db, "U2", db.referrals.at(-1)!.id, "won"),
  ).toThrow(/flag/);
  expect(() =>
    act.addReferral(db, "R1", { ...lead, phone: "08000000101" }),
  ).toThrow(/yourself/);
  expect(() => act.addReferral(db, "R7", lead)).toThrow(/approved/);
  expect(() => act.addReferral(db, "R1", { ...lead, consent: false })).toThrow(
    /agreed/,
  );
});
test("amounts and exports", () => {
  expect(toKobo("₦1,250,000.50")).toBe(125000050);
  expect(toKobo("-5")).toBeNull();
  expect(toKobo("abc")).toBeNull();
  expect(naira(125000000)).toBe("₦1,250,000");
  expect(toBasisPoints("2.5%")).toBe(250);
  expect(toBasisPoints("0")).toBeNull();
  expect(csv([["=1+1", "a,b", 3]])).toBe(`'=1+1,"a,b",3`);
});
