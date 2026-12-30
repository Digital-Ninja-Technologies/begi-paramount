'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { useMe } from '@/lib/store';
import { company, COMPANIES } from '@/lib/config';
import { requestWithdrawal } from '@/lib/actions';
import { balance } from '@/lib/select';
import { maskAccount, naira, toKobo } from '@/lib/format';
import type { Referral } from '@/lib/types';
import { Field, FormDialog, ReferralPill, Two, type Col } from './ui';
import { date } from '@/lib/format';
import { lastEvent } from '@/lib/select';

export function ShareLinks() {
  const { db, me, notify } = useMe();
  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); notify('Link copied.'); } catch { notify('Your browser blocked copying. Press and hold the link to copy it.', true); }
  };
  const open = COMPANIES.filter((c) => db.settings.activeCompanies.includes(c.id)), formOnly = open.filter((c) => !c.site);
  return (
    <>
    <ul className="links">
      {open.filter((c) => c.site).map((c) => {
        const url = `${c.site}/?ref=${me.code}`;
        const text = encodeURIComponent(`I recommend ${c.name}. You can reach them here: ${url}`);
        return (
          <li key={c.id}>
            <div><strong>{c.name}</strong><code>{url.replace('https://', '')}</code></div>
            <div className="actions">
              <button type="button" className="btn line" onClick={() => copy(url)}><Copy size={18} aria-hidden />Copy<span className="sr-only"> {c.short} link</span></button>
              <a className="btn line" href={`https://wa.me/?text=${text}`} target="_blank" rel="noreferrer"><Share2 size={18} aria-hidden />WhatsApp<span className="sr-only">, share {c.short} link</span></a>
            </div>
          </li>
        );
      })}
    </ul>
    {formOnly.length > 0 && <p style={{ marginTop: '1rem' }}>{formOnly.map((c) => c.name).join(' and ')} has no link. To send a client there, use <Link href="/portal/refer">the referral form</Link>.</p>}
    </>
  );
}

export const referralCols: Col<Referral>[] = [
  { head: 'Client', cell: (r) => <Two a={r.organisation || r.clientName} b={r.organisation ? r.clientName : undefined} /> },
  { head: 'Company', cell: (r) => <Two a={company(r.companyId).short} b={r.service} /> },
  { head: 'Value', num: true, cell: (r) => (r.estimatedValue ? naira(r.estimatedValue) : '–'), hideEmpty: (r) => !r.estimatedValue },
  { head: 'Last update', cell: (r) => date(lastEvent(r).at) },
  { head: 'Stage', cell: (r) => <ReferralPill r={r} /> },
];

export function WithdrawDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db, me, run } = useMe();
  const { available } = balance(db, me.id);
  const [amount, setAmount] = useState('');
  return (
    <FormDialog open={open} onClose={onClose} title="Withdraw commission" confirm="Request withdrawal"
      text={<p>You have {naira(available)} available. Begi finance checks every request before paying it.</p>}
      submit={() => {
        const kobo = toKobo(amount);
        return kobo ? run((d) => requestWithdrawal(d, me.id, kobo), `You asked to withdraw ${naira(kobo)}. We will tell you when it is reviewed.`) : 'Enter the amount as a number, such as 50,000.';
      }}>
      <Field label="Amount in naira" hint={`Smallest withdrawal: ${naira(db.settings.minWithdrawal)}`}>{(p) => <input {...p} inputMode="decimal" placeholder="50,000" value={amount} onChange={(e) => setAmount(e.target.value)} />}</Field>
      <button type="button" className="link-btn" style={{ justifySelf: 'start' }} onClick={() => setAmount(String(available / 100))}>Withdraw everything</button>
      {me.bank && <p>Paid to {me.bank.accountName}, {me.bank.bankName}, {maskAccount(me.bank.accountNumber)}</p>}
    </FormDialog>
  );
}
