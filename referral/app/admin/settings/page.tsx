'use client';
import { useState, type FormEvent } from 'react';
import { useAdmin } from '@/lib/store';
import { COMPANIES } from '@/lib/config';
import { saveContent, saveSettings } from '@/lib/actions';
import { toKobo } from '@/lib/format';
import type { CompanyId } from '@/lib/types';
import { ErrorNote, Field, PageHead, Section } from '@/components/ui';
import { Need } from '@/components/shell';

export default function Page() { return <Need any={['settings.manage', 'content.view']}><Settings /></Need>; }
function Settings() {
  const { may } = useAdmin();
  return <><PageHead title="Settings" />{may('settings.manage') && <Money />}{may('content.view') && <Content />}</>;
}
function Money() {
  const { db, user, run } = useAdmin();
  const s = db.settings, [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(run((d) => saveSettings(d, user.id, { minWithdrawal: toKobo(String(f.get('min'))) ?? 0, holdingDays: Number(f.get('hold') || NaN), attributionDays: Number(f.get('link') || NaN), activeCompanies: f.getAll('co') as CompanyId[] }), 'Settings saved.'));
  };
  return (
    <form className="form" style={{ maxWidth: 820 }} onSubmit={submit} noValidate>
      <fieldset><legend>Companies taking referrals</legend><div className="choices">{COMPANIES.map((c) => <label key={c.id} className="choice"><input type="checkbox" name="co" value={c.id} defaultChecked={s.activeCompanies.includes(c.id)} />{c.name}</label>)}</div></fieldset>
      <Field label="Smallest withdrawal in naira">{(p) => <input {...p} name="min" inputMode="decimal" defaultValue={(s.minWithdrawal / 100).toLocaleString('en-NG')} />}</Field>
      <Field label="Holding period in days" hint="How long commission waits after the client pays.">{(p) => <input {...p} name="hold" inputMode="numeric" defaultValue={s.holdingDays} />}</Field>
      <Field label="Referral link lasts for, in days" hint="A client counts if they enquire within this time.">{(p) => <input {...p} name="link" inputMode="numeric" defaultValue={s.attributionDays} />}</Field>
      <ErrorNote>{error}</ErrorNote>
      <div className="actions"><button className="btn">Save settings</button></div>
    </form>
  );
}
function Content() {
  const { db, user, may, run } = useAdmin();
  const edit = may('content.edit');
  const [faqs, setFaqs] = useState(db.settings.faqs), [terms, setTerms] = useState(db.settings.terms), [error, setError] = useState<string | null>(null);
  const set = (i: number, k: 'q' | 'a', v: string) => setFaqs(faqs.map((f, n) => (n === i ? { ...f, [k]: v } : f)));
  return (
    <Section title="Terms and FAQs" text="Agents and referrers read these in Help.">
      <form className="form" style={{ maxWidth: 820 }} noValidate onSubmit={(e) => { e.preventDefault(); setError(run((d) => saveContent(d, user.id, terms, faqs), 'Terms and FAQs saved.')); }}>
        <Field wide label="Terms">{(p) => <textarea {...p} rows={7} readOnly={!edit} value={terms} onChange={(e) => setTerms(e.target.value)} />}</Field>
        {faqs.map((f, i) => (
          <fieldset key={i} className="stack" style={{ gap: '0.6rem' }}>
            <legend>Question {i + 1}</legend>
            <input aria-label={`Question ${i + 1}`} readOnly={!edit} placeholder="Question" value={f.q} onChange={(e) => set(i, 'q', e.target.value)} />
            <textarea aria-label={`Answer ${i + 1}`} readOnly={!edit} placeholder="Answer" style={{ minHeight: 76 }} value={f.a} onChange={(e) => set(i, 'a', e.target.value)} />
            {edit && <button type="button" className="link-btn" style={{ justifySelf: 'start' }} onClick={() => setFaqs(faqs.filter((_, n) => n !== i))}>Remove question {i + 1}</button>}
          </fieldset>
        ))}
        <ErrorNote>{error}</ErrorNote>
        {edit && <div className="actions"><button className="btn">Save terms and FAQs</button><button type="button" className="btn line" onClick={() => setFaqs([...faqs, { q: '', a: '' }])}>Add question</button></div>}
      </form>
    </Section>
  );
}
