'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useMe } from '@/lib/store';
import { COMPANIES } from '@/lib/config';
import { newestFirst } from '@/lib/select';
import type { ReferralStatus } from '@/lib/types';
import { Empty, PageHead, Table, Tabs } from '@/components/ui';
import { referralCols } from '@/components/portal';

type Stage = 'all' | 'submitted' | 'progress' | 'won' | 'paid' | 'closed';
const GROUPS: { id: Stage; label: string; has: ReferralStatus[] | null }[] = [
  { id: 'all', label: 'All', has: null }, { id: 'submitted', label: 'Submitted', has: ['submitted'] },
  { id: 'progress', label: 'In progress', has: ['contacted', 'inspection', 'quoted'] }, { id: 'won', label: 'Won', has: ['won', 'part_paid'] },
  { id: 'paid', label: 'Client paid', has: ['paid'] }, { id: 'closed', label: 'Closed', has: ['lost', 'not_eligible'] },
];
export default function MyReferrals() {
  const { db, me } = useMe();
  const asked = useSearchParams().get('stage') as Stage;
  const [stage, setStage] = useState<Stage>(GROUPS.some((g) => g.id === asked) ? asked : 'all');
  const [co, setCo] = useState('');
  const mine = newestFirst(db.referrals.filter((r) => r.referrerId === me.id && (!co || r.companyId === co)));
  const of = (id: Stage) => { const has = GROUPS.find((g) => g.id === id)!.has; return has ? mine.filter((r) => has.includes(r.status)) : mine; };
  return (
    <>
      <PageHead title="My referrals" actions={me.status === 'active' && <Link className="btn" href="/portal/refer">Refer a client</Link>} />
      <div className="filters">
        <Tabs label="Stage" value={stage} onChange={setStage} items={GROUPS.map((g) => ({ id: g.id, label: g.label, count: of(g.id).length }))} />
        <select aria-label="Company" value={co} onChange={(e) => setCo(e.target.value)}><option value="">All companies</option>{COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      <Table key={stage + co} label="My referrals" rows={of(stage)} cols={referralCols} href={(r) => `/portal/referrals/${r.id}`} empty={<Empty title="Nothing here"><p>No referrals match these filters.</p></Empty>} />
    </>
  );
}
