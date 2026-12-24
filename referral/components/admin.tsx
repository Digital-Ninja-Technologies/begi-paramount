'use client';
import { useState } from 'react';
import { useAdmin } from '@/lib/store';
import { markPaid, reviewWithdrawal } from '@/lib/actions';
import { withdrawalCompanies } from '@/lib/select';
import { maskAccount, naira } from '@/lib/format';
import type { ReferrerStatus, Withdrawal } from '@/lib/types';
import { Field, FormDialog, Pill } from './ui';

export function ReferrerPill({ status }: { status: ReferrerStatus }) {
  const map = { pending: ['Waiting for approval', 'warn'], active: ['Active', 'good'], suspended: ['Suspended', 'bad'], rejected: ['Rejected', 'bad'] } as const;
  return <Pill tone={map[status][1]}>{map[status][0]}</Pill>;
}

/** Approve, reject and pay buttons for one withdrawal, showing only what this person may do. */
export function WithdrawalActions({ w }: { w: Withdrawal }) {
  const { db, user, may, run, covers } = useAdmin();
  const [ask, setAsk] = useState<'approve' | 'reject' | 'pay' | null>(null);
  const review = w.status === 'requested' && may('withdrawals.approve'), pay = w.status === 'approved' && may('withdrawals.pay');
  if (!review && !pay) return null;
  if (!withdrawalCompanies(db, w).every(covers)) return <span className="muted">Includes another company’s commission</span>;
  const who = db.referrers.find((r) => r.id === w.referrerId)!;
  const account = `${w.bank.accountName}, ${w.bank.bankName}, ${may('bank.view') ? w.bank.accountNumber : maskAccount(w.bank.accountNumber)}`;
  const close = () => setAsk(null);
  return (
    <div className="actions">
      {review && <><button className="btn" onClick={() => setAsk('approve')}>Approve</button><button className="btn line" data-danger onClick={() => setAsk('reject')}>Reject</button></>}
      {pay && <button className="btn" onClick={() => setAsk('pay')}>Mark as paid</button>}
      <FormDialog open={ask === 'approve'} onClose={close} title={`Approve ${naira(w.amount)} for ${who.name}?`} confirm="Approve withdrawal" text={<><p>To {account}.</p><p>No money moves yet. Finance makes the transfer, then marks it as paid.</p></>} submit={() => run((d) => reviewWithdrawal(d, user.id, w.id, true), `${w.id} approved.`)} />
      <FormDialog open={ask === 'reject'} onClose={close} danger title={`Reject ${naira(w.amount)} for ${who.name}?`} confirm="Reject withdrawal" text={<p>The money goes back to their available balance.</p>} submit={(f) => run((d) => reviewWithdrawal(d, user.id, w.id, false, String(f.get('reason'))), `${w.id} rejected.`)}>
        <Field label="Reason" hint={`${who.name} will see this.`}>{(p) => <textarea {...p} name="reason" placeholder="What is wrong, and what they should do next" />}</Field>
      </FormDialog>
      <FormDialog open={ask === 'pay'} onClose={close} title={`Mark ${naira(w.amount)} as paid?`} confirm="Mark as paid" text={<p>Only do this after the transfer to {account} has gone through.</p>} submit={(f) => run((d) => markPaid(d, user.id, w.id, String(f.get('reference'))), `${w.id} marked as paid.`)}>
        <Field label="Transfer reference">{(p) => <input {...p} name="reference" placeholder="From your bank or Odoo" />}</Field>
      </FormDialog>
    </div>
  );
}
