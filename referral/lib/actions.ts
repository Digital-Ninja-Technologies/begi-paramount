/**
 * Everything that changes data. Each action checks the person's permission itself, so the
 * same functions can sit behind the server's API. Nothing here trusts the screen.
 */
import { company, describe, REFERRAL_STATUS, REFERRER_TYPE, ROLES } from './config';
import { activeSupers, can, changes, isSuper, refuseUserChange, type UserInput } from './permissions';
import { allocate, balance, DAY, withdrawalCompanies } from './select';
import { naira, maskAccount } from './format';
import type { AdminUser, CommissionRule, CompanyId, Db, Referral, ReferralStatus, Referrer, ReferrerType, Settings } from './types';

export class Refused extends Error {}
const refuse = (message: string): never => { throw new Refused(message); };
const nowIso = () => new Date().toISOString();

function change(db: Db, fn: (draft: Db) => void): Db {
  const draft = structuredClone(db);
  fn(draft);
  return draft;
}
const nextId = (db: Db, prefix: string) => `${prefix}${++db.seq}`;
function log(db: Db, actor: string, action: string, subject: string, detail?: string) {
  db.audit.unshift({ id: nextId(db, 'A'), at: nowIso(), actor, action, subject, detail });
}
function find<T extends { id: string }>(list: T[], id: string): T {
  return list.find((x) => x.id === id) ?? refuse('That record no longer exists.');
}
function admin(db: Db, id: string, permission: string, companyId?: CompanyId): AdminUser {
  const u = db.users.find((x) => x.id === id);
  if (!can(u, permission, companyId)) refuse(`You do not have permission to ${describe(permission)}.`);
  return u!;
}
function referrer(db: Db, id: string): Referrer {
  const r = find(db.referrers, id);
  if (r.status !== 'active') refuse('Your account must be approved and active to do this.');
  return r;
}
const required = (value: string, label: string) => value.trim() || refuse(`Enter ${label}.`);
const digits = (s: string) => s.replace(/\D/g, '').replace(/^234/, '').replace(/^0/, '');
const same = (a: string, b: string) => !!a.trim() && a.trim().toLowerCase() === b.trim().toLowerCase();
const samePhone = (a: string, b: string) => !!digits(a) && digits(a) === digits(b);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/* ---------- Agents and referrers ---------- */

export interface SignUp { name: string; phone: string; email: string; type: 'agent' | 'public'; organisation: string; terms: boolean }
export function signUp(db: Db, input: SignUp): Db {
  required(input.name, 'your full name'); required(input.phone, 'your phone number');
  if (!isEmail(input.email)) refuse('Enter a valid email address.');
  if (!input.terms) refuse('Accept the terms to continue.');
  if (db.referrers.some((r) => same(r.email, input.email) || samePhone(r.phone, input.phone))) refuse('There is already an account with that phone number or email.');
  return change(db, (d) => {
    const stem = input.name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) || 'BEGI';
    let n = 10; while (d.referrers.some((r) => r.code === `${stem}${n}`)) n++;
    d.referrers.push({ id: nextId(d, 'R'), name: input.name.trim(), phone: input.phone.trim(), email: input.email.trim(), organisation: input.organisation.trim() || undefined, type: input.type, status: 'pending', code: `${stem}${n}`, createdAt: nowIso() });
    log(d, input.name.trim(), 'Signed up', input.name.trim(), REFERRER_TYPE[input.type]);
  });
}

export interface NewReferral {
  companyId: CompanyId; clientName: string; organisation: string; phone: string; email: string;
  service: string; estimatedValue?: number; notes: string; documents: string[]; consent: boolean;
}
export function addReferral(db: Db, referrerId: string, input: NewReferral): Db {
  const me = referrer(db, referrerId);
  if (!db.settings.activeCompanies.includes(input.companyId)) refuse('That company is not taking referrals at the moment.');
  if (!company(input.companyId).services.includes(input.service)) refuse(`Choose a ${company(input.companyId).serviceLabel.toLowerCase()}.`);
  required(input.clientName, 'the client’s name'); required(input.phone, 'the client’s phone number');
  if (input.email.trim() && !isEmail(input.email)) refuse('Enter a valid email address for the client.');
  if (!input.consent) refuse('Confirm that the client agreed to be contacted.');
  if (samePhone(me.phone, input.phone) || same(me.email, input.email)) refuse('You cannot refer yourself.');
  const earlier = db.referrals.find((r) => r.companyId === input.companyId && r.status !== 'not_eligible' && (samePhone(r.phone, input.phone) || same(r.email, input.email) || same(r.organisation, input.organisation)));
  return change(db, (d) => {
    const at = nowIso();
    const { consent: _, ...fields } = input;
    const id = nextId(d, 'BR-');
    d.referrals.push({ ...fields, id, referrerId, source: 'manual', status: 'submitted', createdAt: at, events: [{ status: 'submitted', source: 'referrer', at }],
      flag: earlier && `Same phone, email or organisation as ${earlier.id}, sent on ${earlier.createdAt.slice(0, 10)}. The first valid referral wins.` });
    log(d, me.name, 'Sent a referral', id, input.organisation || input.clientName);
  });
}

export function saveBank(db: Db, referrerId: string, bank: { bankName: string; accountNumber: string; accountName: string }): Db {
  const me = referrer(db, referrerId);
  required(bank.bankName, 'your bank'); required(bank.accountName, 'the account name');
  if (!/^\d{10}$/.test(bank.accountNumber)) refuse('Enter the 10-digit account number.');
  return change(db, (d) => {
    find(d.referrers, referrerId).bank = { ...bank, changedAt: nowIso() };
    log(d, me.name, me.bank ? 'Changed bank details' : 'Added bank details', me.name, `${bank.bankName} ${maskAccount(bank.accountNumber)}`);
  });
}

const BANK_PAUSE = 2 * DAY;
/** Why a withdrawal cannot be requested right now, or null when it can. */
export function withdrawalBlock(db: Db, r: Referrer, now = Date.now()): string | null {
  if (r.status !== 'active') return 'Your account must be active before you can withdraw.';
  if (!r.bank) return 'Add your bank details first.';
  if (now - Date.parse(r.bank.changedAt) < BANK_PAUSE) return 'Withdrawals are paused for 48 hours after a change of bank details.';
  if (db.withdrawals.some((w) => w.referrerId === r.id && ['requested', 'approved'].includes(w.status))) return 'You already have a withdrawal in progress.';
  if (balance(db, r.id, now).available < db.settings.minWithdrawal) return `You can withdraw once you have ${naira(db.settings.minWithdrawal)} or more available.`;
  return null;
}
export function requestWithdrawal(db: Db, referrerId: string, amount: number): Db {
  const me = referrer(db, referrerId);
  const block = withdrawalBlock(db, me);
  if (block) refuse(block);
  if (!Number.isSafeInteger(amount) || amount < db.settings.minWithdrawal) refuse(`The smallest withdrawal is ${naira(db.settings.minWithdrawal)}.`);
  if (amount > balance(db, me.id).available) refuse('That is more than you have available.');
  const lines = allocate(db, me.id, amount) ?? refuse('That is more than you have available.');
  return change(db, (d) => {
    const id = nextId(d, 'WD-');
    d.withdrawals.push({ id, referrerId, amount, bank: { ...me.bank! }, status: 'requested', lines, requestedAt: nowIso() });
    log(d, me.name, 'Requested a withdrawal', id, naira(amount));
  });
}

/* ---------- Admin: agents and referrers ---------- */

export function setReferrerStatus(db: Db, actorId: string, id: string, status: Referrer['status']): Db {
  const target = find(db.referrers, id);
  const reviewing = target.status === 'pending' || target.status === 'rejected';
  const actor = admin(db, actorId, reviewing ? 'referrers.approve' : 'referrers.edit');
  const allowed: Record<Referrer['status'], Referrer['status'][]> = { pending: ['active', 'rejected'], rejected: ['active'], active: ['suspended'], suspended: ['active'] };
  if (!allowed[target.status].includes(status)) refuse('That change is not possible from the current status.');
  return change(db, (d) => {
    find(d.referrers, id).status = status;
    log(d, actor.name, status === 'active' ? (reviewing ? 'Approved' : 'Reactivated') : status === 'suspended' ? 'Suspended' : 'Rejected', target.name, REFERRER_TYPE[target.type]);
  });
}
export function setReferrerType(db: Db, actorId: string, id: string, type: ReferrerType): Db {
  const actor = admin(db, actorId, 'referrers.edit');
  return change(db, (d) => {
    const r = find(d.referrers, id);
    log(d, actor.name, 'Changed type', r.name, `${REFERRER_TYPE[r.type]} to ${REFERRER_TYPE[type]}`);
    r.type = type;
  });
}

/* ---------- Admin: referrals ---------- */

const NEEDS_REASON: ReferralStatus[] = ['lost', 'not_eligible'];
export function setReferralStatus(db: Db, actorId: string, id: string, status: ReferralStatus, note = ''): Db {
  const r = find(db.referrals, id);
  const actor = admin(db, actorId, 'referrals.edit', r.companyId);
  if (r.flag) refuse('Review the flag on this referral first.');
  if (status === 'paid') refuse('Record the client’s payment instead, so the commission is worked out.');
  if (r.status === 'paid') refuse('The client has already paid, so the stage can no longer change.');
  if (!NEEDS_REASON.includes(status) && !company(r.companyId).stages.includes(status)) refuse('That company does not use this stage.');
  if (NEEDS_REASON.includes(status)) required(note, 'a reason. The agent will see it');
  return change(db, (d) => {
    const x = find(d.referrals, id);
    x.status = status; x.reason = NEEDS_REASON.includes(status) ? note.trim() : undefined;
    x.events.push({ status, note: note.trim() || undefined, source: 'admin', at: nowIso() });
    log(d, actor.name, 'Updated a referral', id, `${REFERRAL_STATUS[r.status].label} to ${REFERRAL_STATUS[status].label}`);
  });
}
export function resolveFlag(db: Db, actorId: string, id: string, keep: boolean, reason = ''): Db {
  const r = find(db.referrals, id);
  const actor = admin(db, actorId, 'referrals.approve', r.companyId);
  if (!r.flag) refuse('This referral is not flagged.');
  if (!keep) required(reason, 'a reason. The agent will see it');
  return change(db, (d) => {
    const x = find(d.referrals, id);
    x.flag = undefined;
    if (!keep) { x.status = 'not_eligible'; x.reason = reason.trim(); x.events.push({ status: 'not_eligible', note: reason.trim(), source: 'admin', at: nowIso() }); }
    log(d, actor.name, keep ? 'Cleared a flag' : 'Rejected a flagged referral', id, keep ? r.flag : reason.trim());
  });
}
export function reassignReferral(db: Db, actorId: string, id: string, companyId: CompanyId, service: string): Db {
  const r = find(db.referrals, id);
  const actor = admin(db, actorId, 'referrals.edit', r.companyId);
  admin(db, actorId, 'referrals.edit', companyId);
  if (['won', 'paid'].includes(r.status)) refuse('A won or paid referral cannot move to another company.');
  if (companyId === r.companyId) refuse('It is already with that company.');
  if (!company(companyId).services.includes(service)) refuse('Choose a service.');
  return change(db, (d) => {
    const x: Referral = find(d.referrals, id);
    x.companyId = companyId; x.service = service; x.status = 'submitted'; x.reason = undefined;
    x.events.push({ status: 'submitted', note: `Moved from ${company(r.companyId).short} to ${company(companyId).short}`, source: 'admin', at: nowIso() });
    log(d, actor.name, 'Moved a referral', id, `${company(r.companyId).short} to ${company(companyId).short}`);
  });
}

/** A referral keeps the rule that applied on the day it was sent. A rule for one service beats a general rule. */
export function ruleFor(db: Db, r: Pick<Referral, 'companyId' | 'service' | 'createdAt'>): CommissionRule | undefined {
  const live = db.rules.filter((x) => x.companyId === r.companyId && x.activeFrom <= r.createdAt && (!x.activeTo || x.activeTo > r.createdAt)).sort((a, b) => b.activeFrom.localeCompare(a.activeFrom));
  return live.find((x) => x.service === r.service) ?? live.find((x) => !x.service);
}
export function commissionOn(rule: CommissionRule, invoice: number): number {
  const raw = rule.type === 'fixed' ? rule.value : Math.floor((invoice * rule.value) / 10000);
  return Math.min(raw, rule.cap ?? raw);
}
/** Stands in for the Odoo payment check (PRD 14.4) where an invoice has to be recorded by hand. */
export function recordPayment(db: Db, actorId: string, id: string, invoiceAmount: number): Db {
  const r = find(db.referrals, id);
  const actor = admin(db, actorId, 'invoices.record', r.companyId);
  if (!Number.isSafeInteger(invoiceAmount) || invoiceAmount <= 0) refuse('Enter the invoice amount.');
  if (r.status !== 'won' && r.status !== 'paid') refuse('Mark the referral as won before recording a payment.');
  const rule = ruleFor(db, r) ?? refuse('No commission rule applied when this referral was sent. Add one first.');
  const earlier = db.earnings.filter((e) => e.referralId === id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (earlier.length && !rule.months) refuse('Commission on this referral is paid on the first invoice only.');
  if (earlier.length) {
    const end = new Date(earlier[0].createdAt); end.setMonth(end.getMonth() + rule.months);
    if (end.getTime() < Date.now()) refuse(`Commission on this referral ended after ${rule.months} months.`);
  }
  return change(db, (d) => {
    const at = nowIso(), amount = commissionOn(rule, invoiceAmount), x = find(d.referrals, id);
    d.earnings.push({ id: nextId(d, 'E'), referralId: id, referrerId: r.referrerId, invoiceAmount, amount, createdAt: at, availableAt: new Date(Date.parse(at) + d.settings.holdingDays * DAY).toISOString() });
    x.status = 'paid'; x.events.push({ status: 'paid', source: 'admin', at });
    log(d, actor.name, 'Recorded a client payment', id, `Invoice ${naira(invoiceAmount)}, commission ${naira(amount)}`);
  });
}

/* ---------- Admin: commission rules ---------- */

export function addRule(db: Db, actorId: string, input: Omit<CommissionRule, 'id' | 'activeFrom' | 'activeTo'>): Db {
  const actor = admin(db, actorId, 'rules.create', input.companyId);
  if (!Number.isSafeInteger(input.value) || input.value <= 0) refuse('Enter how much the commission is.');
  if (input.type === 'percentage' && input.value > 10000) refuse('A percentage cannot be more than 100%.');
  if (!Number.isInteger(input.months) || input.months < 0 || input.months > 120) refuse('Enter a number of months between 1 and 120.');
  return change(db, (d) => {
    const at = nowIso();
    // A new rule replaces the current one for the same company and service.
    d.rules.filter((x) => x.companyId === input.companyId && x.service === input.service && !x.activeTo).forEach((x) => { x.activeTo = at; });
    const id = nextId(d, 'CR');
    d.rules.push({ ...input, id, activeFrom: at });
    log(d, actor.name, 'Added a commission rule', company(input.companyId).short, `${input.service ?? 'All services'}: ${ruleText(input)}`);
  });
}
export function endRule(db: Db, actorId: string, id: string): Db {
  const rule = find(db.rules, id);
  const actor = admin(db, actorId, 'rules.delete', rule.companyId);
  if (rule.activeTo) refuse('That rule has already ended.');
  return change(db, (d) => {
    find(d.rules, id).activeTo = nowIso();
    log(d, actor.name, 'Ended a commission rule', company(rule.companyId).short, `${rule.service ?? 'All services'}: ${ruleText(rule)}`);
  });
}
export const ruleText = (r: Pick<CommissionRule, 'type' | 'value'>) => (r.type === 'fixed' ? naira(r.value) : `${r.value / 100}%`);

/* ---------- Admin: withdrawals ---------- */

function withdrawalActor(db: Db, actorId: string, id: string, permission: string) {
  const w = find(db.withdrawals, id);
  const actor = admin(db, actorId, permission);
  // Money can come from several companies. Only someone who covers all of them can act on it.
  if (!withdrawalCompanies(db, w).every((c) => can(actor, permission, c))) refuse('This withdrawal includes commission from a company you do not cover.');
  return { w, actor };
}
export function reviewWithdrawal(db: Db, actorId: string, id: string, approve: boolean, reason = ''): Db {
  const { w, actor } = withdrawalActor(db, actorId, id, 'withdrawals.approve');
  if (w.status !== 'requested') refuse('This withdrawal has already been reviewed.');
  if (!approve) required(reason, 'a reason. The agent will see it');
  return change(db, (d) => {
    Object.assign(find(d.withdrawals, id), { status: approve ? 'approved' : 'rejected', reviewedAt: nowIso(), reviewedBy: actor.name, rejectReason: approve ? undefined : reason.trim() });
    log(d, actor.name, approve ? 'Approved a withdrawal' : 'Rejected a withdrawal', id, approve ? naira(w.amount) : reason.trim());
  });
}
export function markPaid(db: Db, actorId: string, id: string, reference: string): Db {
  const { w, actor } = withdrawalActor(db, actorId, id, 'withdrawals.pay');
  if (w.status !== 'approved') refuse('Only an approved withdrawal can be marked as paid.');
  required(reference, 'the transfer reference');
  return change(db, (d) => {
    Object.assign(find(d.withdrawals, id), { status: 'paid', paidAt: nowIso(), paidReference: reference.trim() });
    log(d, actor.name, 'Marked a withdrawal as paid', id, `${naira(w.amount)}, reference ${reference.trim()}`);
  });
}

/* ---------- Admin: users ---------- */

const accessText = (u: Pick<AdminUser, 'permissions' | 'allCompanies' | 'companyIds'>) => (u.allCompanies ? 'all companies' : u.companyIds.map((c) => company(c).short).join(', '));
export function saveUser(db: Db, actorId: string, input: UserInput): Db {
  const actor = find(db.users, actorId);
  const refusal = refuseUserChange(db, actor, input);
  if (refusal) refuse(refusal);
  required(input.name, 'their full name'); required(input.phone, 'their phone number');
  if (!isEmail(input.email)) refuse('Enter a valid email address.');
  if (db.users.some((u) => u.id !== input.id && same(u.email, input.email))) refuse('Someone already uses that email address.');
  if (input.role !== 'super_admin' && !input.allCompanies && !input.companyIds.length) refuse('Choose at least one company.');
  const permissions = input.role === 'super_admin' ? ROLES.super_admin.defaults : input.permissions;
  const fields = { ...input, name: input.name.trim(), phone: input.phone.trim(), email: input.email.trim(), permissions };
  return change(db, (d) => {
    if (!input.id) {
      d.users.push({ ...fields, id: nextId(d, 'U'), status: 'invited', createdAt: nowIso() });
      log(d, actor.name, 'Added a user', fields.name, `${ROLES[input.role].label}, ${accessText(fields)}. Can: ${permissions.map(describe).join('; ') || 'nothing yet'}`);
      return;
    }
    const before = find(db.users, input.id);
    const added = permissions.filter((p) => !before.permissions.includes(p)).map(describe);
    const removed = before.permissions.filter((p) => !permissions.includes(p)).map(describe);
    Object.assign(find(d.users, input.id), fields);
    const detail = [
      before.role !== input.role && `Role: ${ROLES[before.role].label} to ${ROLES[input.role].label}`,
      accessText(before) !== accessText(fields) && `Companies: ${accessText(before)} to ${accessText(fields)}`,
      added.length && `Added: ${added.join('; ')}`, removed.length && `Removed: ${removed.join('; ')}`,
    ].filter(Boolean).join('. ');
    log(d, actor.name, changes(before.permissions, permissions).length ? 'Changed permissions' : 'Updated a user', fields.name, detail || undefined);
  });
}
export function setUserStatus(db: Db, actorId: string, id: string, status: 'active' | 'suspended'): Db {
  const actor = admin(db, actorId, 'users.manage');
  const target = find(db.users, id);
  if (target.id === actor.id) refuse('You cannot suspend yourself.');
  if (isSuper(target) && !isSuper(actor)) refuse('Only a super admin can suspend another super admin.');
  if (isSuper(target) && status === 'suspended' && target.status === 'active' && activeSupers(db) <= 1) refuse('There must be at least one active super admin.');
  return change(db, (d) => {
    find(d.users, id).status = status;
    log(d, actor.name, status === 'active' ? 'Restored access' : 'Suspended access', target.name);
  });
}

/* ---------- Admin: settings ---------- */

export function saveSettings(db: Db, actorId: string, input: Omit<Settings, 'terms' | 'faqs'>): Db {
  const actor = admin(db, actorId, 'settings.manage');
  if (!input.activeCompanies.length) refuse('Keep at least one company switched on.');
  if (!Number.isSafeInteger(input.minWithdrawal) || input.minWithdrawal <= 0) refuse('Enter the smallest withdrawal.');
  if (![input.holdingDays, input.attributionDays].every((n) => Number.isInteger(n) && n >= 0 && n <= 365)) refuse('Enter days between 0 and 365.');
  return change(db, (d) => {
    const s = db.settings;
    Object.assign(d.settings, input);
    const line = (label: string, a: unknown, b: unknown) => (String(a) === String(b) ? '' : `${label}: ${a} to ${b}`);
    log(d, actor.name, 'Changed settings', 'Settings', [line('Smallest withdrawal', naira(s.minWithdrawal), naira(input.minWithdrawal)), line('Holding days', s.holdingDays, input.holdingDays), line('Link days', s.attributionDays, input.attributionDays), line('Companies', s.activeCompanies.map((c) => company(c).short).join(', '), input.activeCompanies.map((c) => company(c).short).join(', '))].filter(Boolean).join('. ') || undefined);
  });
}
export function saveContent(db: Db, actorId: string, terms: string, faqs: Settings['faqs']): Db {
  const actor = admin(db, actorId, 'content.edit');
  required(terms, 'the terms');
  const kept = faqs.filter((f) => f.q.trim() || f.a.trim());
  if (kept.some((f) => !f.q.trim() || !f.a.trim())) refuse('Give every question an answer.');
  return change(db, (d) => { Object.assign(d.settings, { terms, faqs: kept }); log(d, actor.name, 'Changed the terms or FAQs', 'Help'); });
}

/** Exports are checked and logged like any other action. */
export function logExport(db: Db, actorId: string, permission: string, what: string): Db {
  const actor = admin(db, actorId, permission);
  return change(db, (d) => log(d, actor.name, `Exported ${what.toLowerCase()}`, what));
}
