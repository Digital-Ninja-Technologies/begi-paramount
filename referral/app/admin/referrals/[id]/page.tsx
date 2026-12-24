'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useAdmin } from '@/lib/store';
import { company, COMPANIES, REFERRAL_STATUS } from '@/lib/config';
import { commissionOn, reassignReferral, recordPayment, resolveFlag, ruleFor, ruleText, setReferralStatus } from '@/lib/actions';
import { earningStatus, visibleReferrals } from '@/lib/select';
import { date, naira, toKobo } from '@/lib/format';
import type { CompanyId, ReferralStatus } from '@/lib/types';
import { EarningPill, Empty, Field, FormDialog, PageHead, ReferralPill, Section } from '@/components/ui';
import { Need } from '@/components/shell';
import { Trail } from '@/components/trail';

export default function Page() { return <Need any={['referrals.view']}><One /></Need>; }
function One() {
  const { id } = useParams<{ id: string }>();
  const { db, user, may, run, notify, covers } = useAdmin();
  const [ask, setAsk] = useState<'stage' | 'pay' | 'reject' | 'move' | null>(null);
  const [stage, setStage] = useState<ReferralStatus>('contacted'), [invoice, setInvoice] = useState(''), [to, setTo] = useState<CompanyId | ''>('');
  const back = { href: '/admin/referrals', label: 'Referrals' };
  const r = visibleReferrals(db, user).find((x) => x.id === id);
  if (!r) return <><PageHead title="Referral not found" back={back} /><Empty title="It does not exist, or belongs to a company you do not cover" /></>;
  const c = company(r.companyId), agent = db.referrers.find((x) => x.id === r.referrerId)!;
  const earnings = db.earnings.filter((e) => e.referralId === r.id), rule = ruleFor(db, r);
  const stages = [...c.stages.filter((s) => s !== 'paid'), 'lost', 'not_eligible'].filter((s) => s !== r.status) as ReferralStatus[];
  const others = COMPANIES.filter((x) => x.id !== r.companyId && covers(x.id) && db.settings.activeCompanies.includes(x.id));
  const edit = may('referrals.edit') && !r.flag && r.status !== 'paid';
  const payable = may('invoices.record') && (r.status === 'won' || (r.status === 'paid' && !!rule?.months));
  const match = r.flag?.match(/BR-\d+/)?.[0], amount = toKobo(invoice), close = () => setAsk(null);
  return (
    <>
      <PageHead back={back} title={r.organisation || r.clientName} text={`${r.id}, sent ${date(r.createdAt)} by ${agent.name}`} actions={<>
        {payable && <button className="btn" onClick={() => { setInvoice(''); setAsk('pay'); }}>Record client payment</button>}
        {edit && <button className={`btn${payable ? ' line' : ''}`} onClick={() => { setStage(stages[Math.max(0, c.stages.indexOf(r.status))] ?? stages[0]); setAsk('stage'); }}>Update stage</button>}
        {edit && r.status !== 'won' && others.length > 0 && <button className="btn line" onClick={() => { setTo(''); setAsk('move'); }}>Move to another company</button>}
      </>} />
      {r.flag && (
        <div className="note stack" data-tone="warn">
          <div><strong>Check this referral before it goes further.</strong><br />{r.flag} {match && covers(r.companyId) && <Link href={`/admin/referrals/${match}`}>Open {match}</Link>}</div>
          {may('referrals.approve') && <div className="actions"><button className="btn" onClick={() => { const e = run((d) => resolveFlag(d, user.id, r.id, true), 'Flag cleared. The referral can go ahead.'); if (e) notify(e, true); }}>Clear flag and accept</button><button className="btn line" data-danger onClick={() => setAsk('reject')}>Mark not eligible</button></div>}
        </div>
      )}
      <div className="cols">
        <Section title="Progress" actions={<ReferralPill r={r} flags />}><Trail r={r} /></Section>
        <div>
          <Section title="Details"><dl className="facts">
            <div><dt>Client</dt><dd>{r.clientName}</dd></div><div><dt>Phone</dt><dd>{r.phone}</dd></div>{r.email && <div><dt>Email</dt><dd>{r.email}</dd></div>}
            <div><dt>Company</dt><dd>{c.name}</dd></div><div><dt>{c.serviceLabel}</dt><dd>{r.service}</dd></div>
            {r.estimatedValue && <div><dt>Estimated value</dt><dd>{naira(r.estimatedValue)}</dd></div>}
            {r.notes && <div><dt>Description</dt><dd>{r.notes}</dd></div>}
            {r.documents.length > 0 && <div><dt>Documents</dt><dd>{r.documents.join(', ')}</dd></div>}
            <div><dt>Sent by</dt><dd>{may('referrers.view') ? <Link href={`/admin/referrers/${agent.id}`}>{agent.name}</Link> : agent.name}{r.source === 'link' ? ', through their link' : ''}</dd></div>
          </dl></Section>
          <Section title="Commission">
            {rule && <p className="muted" style={{ marginBottom: '0.75rem' }}>{ruleText(rule)} {rule.type === 'percentage' ? 'of' : 'on'} {rule.months ? `each invoice for ${rule.months} months` : 'the first invoice'}{rule.cap ? `, up to ${naira(rule.cap)}` : ''}</p>}
            {earnings.length > 0 ? <dl className="facts">{earnings.map((e) => <div key={e.id}><dt>Invoice {naira(e.invoiceAmount)}</dt><dd><strong>{naira(e.amount)}</strong> <EarningPill status={earningStatus(db, e)} /></dd></div>)}</dl> : <p>None yet. It is created when the client’s payment is recorded.</p>}
          </Section>
        </div>
      </div>

      <FormDialog open={ask === 'stage'} onClose={close} title="Update stage" confirm="Update stage" submit={(f) => run((d) => setReferralStatus(d, user.id, r.id, stage, String(f.get('note'))), `Stage changed to ${REFERRAL_STATUS[stage].label.toLowerCase()}.`)}>
        <Field label="New stage" hint={REFERRAL_STATUS[stage].help}>{(p) => <select {...p} value={stage} onChange={(e) => setStage(e.target.value as ReferralStatus)}>{stages.map((s) => <option key={s} value={s}>{REFERRAL_STATUS[s].label}</option>)}</select>}</Field>
        <Field label={stage === 'lost' || stage === 'not_eligible' ? 'Reason' : 'Note (optional)'} hint={`${agent.name} will see this.`}>{(p) => <textarea {...p} name="note" placeholder="What happened?" />}</Field>
      </FormDialog>
      <FormDialog open={ask === 'pay'} onClose={close} title="Record client payment" confirm="Record payment" text={<p>Do this only when the client has paid. Once Odoo is connected, it happens by itself.</p>} submit={() => (amount ? run((d) => recordPayment(d, user.id, r.id, amount), 'Payment recorded and commission added.') : 'Enter the invoice amount as a number, such as 1,200,000.')}>
        <Field label="Invoice amount paid, in naira" hint={amount && rule ? `Commission for ${agent.name}: ${naira(commissionOn(rule, amount))}` : undefined}>{(p) => <input {...p} inputMode="decimal" placeholder="1,200,000" value={invoice} onChange={(e) => setInvoice(e.target.value)} />}</Field>
      </FormDialog>
      <FormDialog open={ask === 'reject'} onClose={close} danger title="Mark as not eligible?" confirm="Mark not eligible" text={<p>It will not earn commission. Nothing is deleted.</p>} submit={(f) => run((d) => resolveFlag(d, user.id, r.id, false, String(f.get('reason'))), 'Marked as not eligible.')}>
        <Field label="Reason" hint={`${agent.name} will see this.`}>{(p) => <textarea {...p} name="reason" placeholder="Why it cannot earn commission" />}</Field>
      </FormDialog>
      <FormDialog open={ask === 'move'} onClose={close} title="Move to another company" confirm="Move referral" text={<p>It starts again as submitted, under the new company’s commission rule.</p>} submit={(f) => (to ? run((d) => reassignReferral(d, user.id, r.id, to, String(f.get('service') ?? '')), `Moved to ${company(to).short}.`) : 'Choose a company.')}>
        <Field label="Company">{(p) => <select {...p} value={to} onChange={(e) => setTo(e.target.value as CompanyId)}><option value="" disabled>Choose one</option>{others.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</Field>
        {to && <Field label={company(to).serviceLabel}>{(p) => <select {...p} key={to} name="service" defaultValue=""><option value="" disabled>Choose one</option>{company(to).services.map((s) => <option key={s}>{s}</option>)}</select>}</Field>}
      </FormDialog>
    </>
  );
}
