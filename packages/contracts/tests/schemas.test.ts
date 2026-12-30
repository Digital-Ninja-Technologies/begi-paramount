import { expect, test } from "vitest";
import {
  adminReferralsSearchSchema,
  adminReferrersSearchSchema,
  adminWithdrawalsSearchSchema,
  bankSchema,
  commissionRuleSchema,
  contentSchema,
  loginSearchSchema,
  newReferralSchema,
  portalReferralsSearchSchema,
  recordPaymentSchema,
  settingsSchema,
  signUpSchema,
  userInputSchema,
} from "../src";

test("bankSchema enforces 10-digit NUBAN account numbers", () => {
  expect(
    bankSchema.safeParse({
      bankName: "GTBank",
      accountNumber: "0123456789",
      accountName: "Amaka Obi",
    }).success,
  ).toBe(true);

  expect(
    bankSchema.safeParse({
      bankName: "GTBank",
      accountNumber: "12345",
      accountName: "Amaka Obi",
    }).success,
  ).toBe(false);

  expect(
    bankSchema.safeParse({
      bankName: "GTBank",
      accountNumber: "012345678A",
      accountName: "Amaka Obi",
    }).success,
  ).toBe(false);
});

test("search param schemas safely fall back on invalid input", () => {
  expect(portalReferralsSearchSchema.parse({ stage: "won" })).toEqual({
    stage: "won",
  });
  expect(portalReferralsSearchSchema.parse({ stage: "bogus" })).toEqual({
    stage: undefined,
  });

  expect(adminReferralsSearchSchema.parse({ view: "flagged" })).toEqual({
    view: "flagged",
  });
  expect(adminReferralsSearchSchema.parse({ view: "unknown" })).toEqual({
    view: undefined,
  });

  expect(adminReferrersSearchSchema.parse({ status: "pending" })).toEqual({
    status: "pending",
  });
  expect(adminReferrersSearchSchema.parse({ status: "other" })).toEqual({
    status: undefined,
  });

  expect(adminWithdrawalsSearchSchema.parse({ status: "approved" })).toEqual({
    status: "approved",
  });
  expect(adminWithdrawalsSearchSchema.parse({ status: "invalid" })).toEqual({
    status: undefined,
  });

  expect(loginSearchSchema.parse({ redirect: 123 })).toEqual({
    redirect: "",
  });
});

test("referral, payment, commission, and settings schemas validate business rules", () => {
  expect(
    signUpSchema.safeParse({
      name: "Ada Obi",
      phone: "0800 000 0101",
      email: "ada@example.com",
      organisation: "",
      type: "agent",
      terms: false,
    }).success,
  ).toBe(false);

  expect(
    newReferralSchema.safeParse({
      companyId: "paramount",
      clientName: "Grace Udo",
      phone: "0800 000 1000",
      email: "",
      service: "Procurement & General Supply",
      consent: true,
    }).success,
  ).toBe(true);

  expect(
    commissionRuleSchema.safeParse({
      companyId: "paramount",
      type: "percentage",
      value: 10001,
      months: 0,
    }).success,
  ).toBe(false);

  expect(
    recordPaymentSchema.safeParse({
      invoiceTotal: 1_000_000_00,
      paid: 5000,
      paidOn: "2026-12-24",
    }).success,
  ).toBe(true);

  expect(
    userInputSchema.safeParse({
      name: "Kemi Lawal",
      phone: "0800 000 0203",
      email: "kemi@example.com",
      role: "company_viewer",
      permissions: ["referrals.view"],
      allCompanies: false,
      companyIds: [],
    }).success,
  ).toBe(false);

  expect(
    settingsSchema.safeParse({
      minWithdrawal: 20_000_00,
      holdingDays: 14,
      attributionDays: 90,
      activeCompanies: [],
    }).success,
  ).toBe(false);

  expect(
    contentSchema.safeParse({
      terms: "Valid terms",
      faqs: [{ q: "Question only?", a: "" }],
    }).success,
  ).toBe(false);
});
