'use client';
import { useParams } from 'next/navigation';
import { useMe } from '@/lib/store';
import { company } from '@/lib/config';
import { earningStatus } from '@/lib/select';
import { date, naira } from '@/lib/format';
import { EarningPill, Empty, PageHead, ReferralPill, Section } from '@/components/ui';
import { Trail } from '@/components/trail';

export default function MyReferral() {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useMe();
  const back = { href: '/portal/referrals', label: 'My referrals' };
  const r = db.referrals.find((x) => x.id === id && x.referrerId === me.id);
  if (!r) return <><PageHead title="Referral not found" back={back} /><Empty title="This is not one of your referrals" /></>;
  const earnings = db.earnings.filter((e) => e.referralId === r.id);
  return (
    <>
      <PageHead back={back} title={r.organisation || r.clientName} text={`${r.id}, sent ${date(r.createdAt)}`} actions={<ReferralPill r={r} />} />
      {r.flag && <p className="note" data-tone="warn">We are checking whether this client is already known to {company(r.companyId).short}. We will update you here.</p>}
      <div className="cols">
        <Section title="Progress"><Trail r={r} /></Section>
        <div>
          <Section title="Details">
            <dl className="facts">
              <div><dt>Client</dt><dd>{r.clientName}</dd></div>
              <div><dt>Phone</dt><dd>{r.phone}</dd></div>
              {r.email && <div><dt>Email</dt><dd>{r.email}</dd></div>}
              <div><dt>Company</dt><dd>{company(r.companyId).name}</dd></div>
              <div><dt>{company(r.companyId).serviceLabel}</dt><dd>{r.service}</dd></div>
              {r.estimatedValue && <div><dt>Estimated value</dt><dd>{naira(r.estimatedValue)}</dd></div>}
              {r.notes && <div><dt>Description</dt><dd>{r.notes}</dd></div>}
              {r.documents.length > 0 && <div><dt>Documents</dt><dd>{r.documents.join(', ')}</dd></div>}
            </dl>
          </Section>
          <Section title="Commission">
            {earnings.length ? <dl className="facts">{earnings.map((e) => { const s = earningStatus(db, e); return <div key={e.id}><dt>Invoice {naira(e.invoiceAmount)}</dt><dd><strong>{naira(e.amount)}</strong> <EarningPill status={s} />{s === 'pending' && <><br /><small className="muted">Available on {date(e.availableAt)}</small></>}</dd></div>; })}</dl>
              : <p className="muted">Commission appears here when the client pays their invoice.</p>}
          </Section>
        </div>
      </div>
    </>
  );
}
