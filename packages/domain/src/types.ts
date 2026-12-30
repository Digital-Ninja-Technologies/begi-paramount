export type CompanyId = "paramount" | "bfm" | "clean" | "gavikina";

export type ReferralStatus =
  | "submitted"
  | "contacted"
  | "inspection"
  | "quoted"
  | "won"
  | "part_paid"
  | "paid"
  | "lost"
  | "not_eligible";

export type ReferrerType = "agent" | "public" | "staff";
export type ReferrerStatus = "pending" | "active" | "suspended" | "rejected";

export interface Bank {
  bankName: string;
  accountNumber: string;
  accountName: string;
  changedAt: string;
}

export interface Referrer {
  id: string;
  name: string;
  phone: string;
  email: string;
  organisation?: string;
  type: ReferrerType;
  status: ReferrerStatus;
  code: string;
  bank?: Bank;
  createdAt: string;
}

export interface ReferralEvent {
  status: ReferralStatus;
  note?: string;
  source: "referrer" | "link" | "admin" | "company";
  at: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  companyId: CompanyId;
  source: "link" | "manual";
  clientName: string;
  organisation: string;
  phone: string;
  email: string;
  /** Division for Begi Paramount, service of interest for the other companies. */
  service: string;
  /** Kobo. Asked for on Begi Paramount opportunities only. */
  estimatedValue?: number;
  notes: string;
  documents: string[];
  /** Set by an admin for this referral only. Used instead of the company's rule. */
  commission?: { type: CommissionRule["type"]; value: number; cap?: number };
  status: ReferralStatus;
  flag?: string;
  reason?: string;
  createdAt: string;
  events: ReferralEvent[];
}

export interface CommissionRule {
  id: string;
  companyId: CompanyId;
  service?: string;
  type: "percentage" | "fixed";
  /** Basis points for a percentage (250 = 2.5%), kobo for a fixed amount. */
  value: number;
  /** 0 pays on the first invoice only; otherwise on each invoice for this many months. */
  months: number;
  /** Kobo, per invoice. */
  cap?: number;
  activeFrom: string;
  activeTo?: string;
}

/** One payment from a client, and the commission it earned. An invoice paid in parts has several, sharing its number. */
export interface Earning {
  id: string;
  referralId: string;
  referrerId: string;
  invoiceId: string;
  invoiceTotal: number;
  /** Share of the invoice this payment covers, in basis points (5000 = 50%). */
  percent: number;
  /** What the client paid this time, in kobo. */
  received: number;
  /** Commission on this payment, in kobo. */
  amount: number;
  /** The day the client paid. The holding period starts here. */
  createdAt: string;
  availableAt: string;
  reversed?: boolean;
}

export type WithdrawalStatus = "requested" | "approved" | "rejected" | "paid";
export interface Withdrawal {
  id: string;
  referrerId: string;
  amount: number;
  bank: Bank;
  status: WithdrawalStatus;
  /** Which earnings the money comes from, oldest first. */
  lines: { earningId: string; amount: number }[];
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  paidAt?: string;
  paidReference?: string;
  rejectReason?: string;
}

export type RoleId =
  | "super_admin"
  | "referral_manager"
  | "finance"
  | "company_viewer";
export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: RoleId;
  permissions: string[];
  allCompanies: boolean;
  companyIds: CompanyId[];
  status: "invited" | "active" | "suspended";
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  subject: string;
  detail?: string;
}

export interface Settings {
  minWithdrawal: number;
  holdingDays: number;
  attributionDays: number;
  activeCompanies: CompanyId[];
  terms: string;
  faqs: { q: string; a: string }[];
}

export interface Db {
  referrers: Referrer[];
  referrals: Referral[];
  rules: CommissionRule[];
  earnings: Earning[];
  withdrawals: Withdrawal[];
  users: AdminUser[];
  audit: AuditEntry[];
  settings: Settings;
  seq: number;
}
