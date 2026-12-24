import { expect, test } from 'vitest';
import { seed } from '@/lib/seed';
import * as act from '@/lib/actions';
import { allocated, balance, DAY, earningStatus } from '@/lib/select';
import { csv, naira, toKobo } from '@/lib/format';
import type { NewReferral } from '@/lib/actions';

const lead: NewReferral = { companyId: 'paramount', clientName: 'Test Client', organisation: 'Test Org', phone: '0800 999 9999', email: 'client@test.example.com', service: 'Procurement & General Supply', estimatedValue: 100_00, notes: '', documents: [], consent: true };

test('sample balances add up and no earning is spent twice', () => {
  const db = seed();
  for (const r of db.referrers) {
    const b = balance(db, r.id);
    const earned = db.earnings.filter((e) => e.referrerId === r.id).reduce((n, e) => n + e.amount, 0);
    expect(b.available).toBeGreaterThanOrEqual(0);
    expect(b.pending + b.available + b.processing + b.withdrawn).toBe(earned);
  }
  for (const e of db.earnings) expect(allocated(db, e.id)).toBeLessThanOrEqual(e.amount);
  for (const w of db.withdrawals) expect(w.lines.reduce((n, l) => n + l.amount, 0)).toBe(w.amount);
});
test('commission starts only when the client pays, then waits for the holding period', () => {
  let db = act.addReferral(seed(), 'R1', lead);
  const id = db.referrals.at(-1)!.id;
  expect(() => act.recordPayment(db, 'U4', id, 1_000_000_00)).toThrow(/won/);
  expect(() => act.setReferralStatus(db, 'U2', id, 'paid')).toThrow(/Record/);
  db = act.setReferralStatus(db, 'U2', id, 'won');
  const before = balance(db, 'R1');
  db = act.recordPayment(db, 'U4', id, 1_000_000_00);
  const e = db.earnings.at(-1)!;
  expect(e.amount).toBe(20_000_00);
  expect(earningStatus(db, e)).toBe('pending');
  expect(earningStatus(db, e, Date.now() + 15 * DAY)).toBe('available');
  expect(balance(db, 'R1').available).toBe(before.available);
  expect(balance(db, 'R1').pending).toBe(before.pending + 20_000_00);
  expect(() => act.recordPayment(db, 'U4', id, 1_000_000_00)).toThrow(/first invoice/);
});
test('caps, fixed amounts and service rules', () => {
  const db = seed(), rule = (id: string) => db.rules.find((r) => r.id === id)!;
  expect(act.commissionOn(rule('CR1'), 500_000_000_00)).toBe(2_000_000_00);
  expect(act.commissionOn(rule('CR5'), 3_000_000_00)).toBe(50_000_00);
  expect(act.ruleFor(db, { companyId: 'paramount', service: 'Fleet Management & Mobility Solutions', createdAt: new Date().toISOString() })!.id).toBe('CR2');
});
test('a new rule leaves earlier referrals on the old one', async () => {
  let db = act.addReferral(seed(), 'R1', lead);
  const early = db.referrals.at(-1)!;
  await new Promise((r) => setTimeout(r, 5));
  db = act.addRule(db, 'U1', { companyId: 'paramount', type: 'percentage', value: 900, months: 0 });
  expect(act.ruleFor(db, early)!.id).toBe('CR1');
  await new Promise((r) => setTimeout(r, 5));
  expect(act.ruleFor(db, { ...early, createdAt: new Date().toISOString() })!.value).toBe(900);
});
test('withdrawals: limits, one at a time, review, then paid', () => {
  let db = seed();
  const { available } = balance(db, 'R1');
  expect(() => act.requestWithdrawal(db, 'R1', available + 1)).toThrow(/more than/);
  expect(() => act.requestWithdrawal(db, 'R1', 100)).toThrow(/smallest/);
  db = act.requestWithdrawal(db, 'R1', available);
  const id = db.withdrawals.at(-1)!.id;
  expect(balance(db, 'R1').available).toBe(0);
  expect(() => act.requestWithdrawal(db, 'R1', available)).toThrow(/in progress/);
  expect(() => act.markPaid(db, 'U4', id, 'X')).toThrow(/approved/);
  expect(() => act.reviewWithdrawal(db, 'U2', id, true)).toThrow(/permission/);
  expect(() => act.reviewWithdrawal(db, 'U4', id, false, ' ')).toThrow(/reason/);
  expect(balance(act.reviewWithdrawal(db, 'U4', id, false, 'Wrong account'), 'R1').available).toBe(available);
  db = act.markPaid(act.reviewWithdrawal(db, 'U4', id, true), 'U4', id, 'REF1');
  expect(db.withdrawals.at(-1)!.status).toBe('paid');
});
test('changing bank details pauses withdrawals', () => {
  const db = act.saveBank(seed(), 'R1', { bankName: 'Sample Bank', accountNumber: '0000000001', accountName: 'Amaka Obi' });
  expect(() => act.requestWithdrawal(db, 'R1', 20_000_00)).toThrow(/48 hours/);
});
test('someone who covers one company cannot approve money from another', () => {
  let db = seed();
  const u5 = db.users.find((u) => u.id === 'U5')!;
  db = act.saveUser(db, 'U1', { ...u5, companyIds: ['bfm'], permissions: ['withdrawals.view', 'withdrawals.approve'] });
  expect(() => act.reviewWithdrawal(db, 'U5', 'WD-107', true)).toThrow(/do not cover/);
});
test('duplicates are flagged, self-referrals and unapproved accounts are refused', () => {
  let db = act.addReferral(seed(), 'R1', lead);
  db = act.addReferral(db, 'R2', { ...lead, clientName: 'Other', organisation: '', email: '', phone: '+234 800 999 9999' });
  expect(db.referrals.at(-1)!.flag).toMatch(/Same phone/);
  expect(() => act.setReferralStatus(db, 'U2', db.referrals.at(-1)!.id, 'won')).toThrow(/flag/);
  expect(() => act.addReferral(db, 'R1', { ...lead, phone: '08000000101' })).toThrow(/yourself/);
  expect(() => act.addReferral(db, 'R7', lead)).toThrow(/approved/);
  expect(() => act.addReferral(db, 'R1', { ...lead, consent: false })).toThrow(/agreed/);
});
test('amounts and exports', () => {
  expect(toKobo('₦1,250,000.50')).toBe(125000050);
  expect(toKobo('-5')).toBeNull();
  expect(toKobo('abc')).toBeNull();
  expect(naira(125000000)).toBe('₦1,250,000');
  expect(csv([['=1+1', 'a,b', 3]])).toBe(`'=1+1,"a,b",3`);
});
