import type {
  CompanyId,
  ReferralStatus,
  ReferrerType,
  RoleId,
  WithdrawalStatus,
} from "./types";

export interface Company {
  id: CompanyId;
  name: string;
  short: string /** Where share links go. Leave out when the company's website does not take them. */;
  site?: string;
  services: string[];
  serviceLabel: string;
  stages: ReferralStatus[];
}

/**
 * Companies a client can be referred to. Which ones are switched on is a setting,
 * so the portal can serve Begi Paramount alone or every Begi company.
 */
export const COMPANIES: Company[] = [
  {
    id: "paramount",
    name: "Begi Paramount",
    short: "Paramount",
    site: "https://begiparamount.com",
    serviceLabel: "Division",
    services: [
      "Procurement & General Supply",
      "Government & Institutional Contracts",
      "Project Contracting & Delivery",
      "OEM Partnerships & Distribution",
      "Fleet Management & Mobility Solutions",
    ],
    stages: ["submitted", "contacted", "quoted", "won", "paid"],
  },
  {
    id: "bfm",
    name: "BFM (Begi Facility Management)",
    short: "BFM",
    site: "https://begifm.com",
    serviceLabel: "Service of interest",
    services: [
      "Facility management contract",
      "Repairs and maintenance",
      "One-off job",
    ],
    stages: ["submitted", "contacted", "inspection", "quoted", "won", "paid"],
  },
  {
    id: "clean",
    name: "Begi Clean",
    short: "Begi Clean",
    site: "https://begiclean.com",
    serviceLabel: "Service of interest",
    services: ["Contract cleaning", "Deep clean", "One-off clean"],
    stages: ["submitted", "contacted", "inspection", "quoted", "won", "paid"],
  },
  {
    // No share link: its website is not part of this work, so agents use the form.
    id: "gavikina",
    name: "Gavikina Energy",
    short: "Gavikina",
    serviceLabel: "Service of interest",
    services: [
      "Solar for a home",
      "Solar for a business",
      "Solar for several sites",
    ],
    stages: ["submitted", "contacted", "inspection", "quoted", "won", "paid"],
  },
];
export const company = (id: CompanyId) => COMPANIES.find((c) => c.id === id)!;

export type Tone = "neutral" | "info" | "good" | "warn" | "bad";
export const REFERRAL_STATUS: Record<
  ReferralStatus,
  { label: string; tone: Tone; help: string }
> = {
  submitted: {
    label: "Submitted",
    tone: "neutral",
    help: "We have the details and are checking them.",
  },
  contacted: {
    label: "Contacted",
    tone: "info",
    help: "The company has spoken to the client.",
  },
  inspection: {
    label: "Inspection booked",
    tone: "info",
    help: "A site visit is booked.",
  },
  quoted: {
    label: "Quote sent",
    tone: "info",
    help: "The client has a quote to decide on.",
  },
  won: {
    label: "Won",
    tone: "good",
    help: "The client said yes. Commission follows when they pay.",
  },
  part_paid: {
    label: "Part paid",
    tone: "info",
    help: "The client has paid part of the invoice. The rest of the commission follows when they pay the rest.",
  },
  paid: {
    label: "Client paid",
    tone: "good",
    help: "The client has paid, so commission has been added.",
  },
  lost: { label: "Lost", tone: "bad", help: "The client did not go ahead." },
  not_eligible: {
    label: "Not eligible",
    tone: "bad",
    help: "This referral cannot earn commission.",
  },
};
export const WITHDRAWAL_STATUS: Record<
  WithdrawalStatus,
  { label: string; tone: Tone }
> = {
  requested: { label: "Waiting for review", tone: "warn" },
  approved: { label: "Approved", tone: "info" },
  rejected: { label: "Rejected", tone: "bad" },
  paid: { label: "Paid", tone: "good" },
};
export const REFERRER_TYPE: Record<ReferrerType, string> = {
  agent: "Agent",
  public: "Public referrer",
  staff: "Staff",
};

/* Permissions (PRD 5.2 to 5.5) */
export const ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "approve",
  "export",
] as const;
export type Action = (typeof ACTIONS)[number];
export const ACTION_LABEL: Record<Action, string> = {
  view: "View",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  approve: "Approve",
  export: "Export",
};

export interface Area {
  id: string;
  label: string;
  help: string;
  actions: Partial<Record<Action, string>>;
  sensitive?: Action[];
}
/** Each action's text completes "Can ..." and "Cannot ..." in the review summary. */
export const AREAS: Area[] = [
  {
    id: "referrers",
    label: "Agents and referrers",
    help: "People who send clients",
    sensitive: ["approve"],
    actions: {
      view: "see agents and referrers",
      edit: "change an agent’s type, suspend or reactivate them",
      approve: "approve or reject new agents and referrers",
      export: "export the list of agents and referrers",
    },
  },
  {
    id: "referrals",
    label: "Referrals",
    help: "Clients and opportunities sent in",
    actions: {
      view: "see referrals",
      edit: "update a referral’s stage or move it to another company",
      approve: "clear or reject flagged referrals",
      export: "export referrals",
    },
  },
  {
    id: "rules",
    label: "Commission rules",
    help: "What each company pays",
    sensitive: ["create", "delete"],
    actions: {
      view: "see commission rules",
      create: "set commission rates, for a company or one referral",
      delete: "end commission rules",
    },
  },
  {
    id: "withdrawals",
    label: "Withdrawals",
    help: "Requests to be paid",
    sensitive: ["approve"],
    actions: {
      view: "see withdrawal requests",
      approve: "approve or reject withdrawals",
      export: "export withdrawals for bank transfer",
    },
  },
  {
    id: "reports",
    label: "Reports",
    help: "Results by company, person and month",
    actions: {
      view: "see reports and revenue figures",
      export: "export reports",
    },
  },
  {
    id: "content",
    label: "Terms and FAQs",
    help: "What agents read in Help",
    actions: {
      view: "see the terms and FAQs settings",
      edit: "change the terms and FAQs",
    },
  },
];

export interface Special {
  id: string;
  label: string;
  help: string;
  does: string;
  requires?: string;
}
export const SPECIALS: Special[] = [
  {
    id: "invoices.record",
    label: "Record a client payment",
    help: "Creates commission for the agent",
    does: "record or reverse a client payment, which changes commission",
    requires: "referrals.view",
  },
  {
    id: "withdrawals.pay",
    label: "Mark withdrawals as paid",
    help: "After the bank transfer is made",
    does: "mark withdrawals as paid",
    requires: "withdrawals.view",
  },
  {
    id: "bank.view",
    label: "View bank details",
    help: "Full account numbers of agents",
    does: "see full bank account details",
  },
  {
    id: "users.manage",
    label: "Manage users and permissions",
    help: "Add people and decide their access",
    does: "add people and set their permissions",
  },
  {
    id: "settings.manage",
    label: "Change settings",
    help: "Companies, holding period and limits",
    does: "change companies, holding period and withdrawal limits",
  },
  {
    id: "audit.view",
    label: "View the activity log",
    help: "Who changed what, and when",
    does: "see the activity log",
  },
];

export const ALL_PERMISSIONS = [
  ...AREAS.flatMap((a) =>
    ACTIONS.filter((x) => a.actions[x]).map((x) => `${a.id}.${x}`),
  ),
  ...SPECIALS.map((s) => s.id),
];
export const SENSITIVE = new Set([
  ...AREAS.flatMap((a) => (a.sensitive ?? []).map((x) => `${a.id}.${x}`)),
  ...SPECIALS.map((s) => s.id),
]);
export function describe(permission: string): string {
  const special = SPECIALS.find((s) => s.id === permission);
  if (special) return special.does;
  const [area, action] = permission.split(".");
  return (
    AREAS.find((a) => a.id === area)?.actions[action as Action] ?? permission
  );
}

/** A role only fills in the starting permissions. What is saved on the person is what counts. */
export const ROLES: Record<
  RoleId,
  { label: string; help: string; defaults: string[] }
> = {
  super_admin: {
    label: "Super admin",
    help: "Full access to everything, always.",
    defaults: ALL_PERMISSIONS,
  },
  referral_manager: {
    label: "Referral manager",
    help: "Looks after agents and their referrals.",
    defaults: [
      "referrers.view",
      "referrers.edit",
      "referrers.approve",
      "referrals.view",
      "referrals.edit",
      "referrals.approve",
      "referrals.export",
      "rules.view",
      "reports.view",
      "content.view",
    ],
  },
  finance: {
    label: "Finance",
    help: "Checks and pays withdrawals.",
    defaults: [
      "referrers.view",
      "referrals.view",
      "rules.view",
      "withdrawals.view",
      "withdrawals.approve",
      "withdrawals.export",
      "withdrawals.pay",
      "invoices.record",
      "bank.view",
      "reports.view",
      "reports.export",
    ],
  },
  company_viewer: {
    label: "Company viewer",
    help: "Sees one company’s referrals and payouts.",
    defaults: ["referrals.view", "withdrawals.view", "reports.view"],
  },
};
