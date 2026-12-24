'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { seed } from './seed';
import { can, inScope } from './permissions';
import type { AdminUser, CompanyId, Db, Referrer } from './types';

/**
 * Review version: data lives in this browser only. When the database is ready, `run` becomes a
 * call to the server, which runs the same functions from lib/actions.ts.
 */
type Session = { kind: 'referrer' | 'admin'; id: string } | null;
interface State { db: Db; session: Session }
interface Store extends State {
  me?: Referrer; user?: AdminUser;
  run: (action: (db: Db) => Db, done?: string) => string | null;
  signIn: (s: Session) => void; reset: () => void; notify: (message: string, bad?: boolean) => void;
}
const KEY = 'begi-referral-review-v2';
const Context = createContext<Store | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage blocked or damaged: start again from the sample data */ }
  return { db: seed(), session: null };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [toast, setToast] = useState<{ message: string; bad?: boolean } | null>(null);
  const latest = useRef<State | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = useCallback((next: State) => {
    latest.current = next; setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* keep working in memory */ }
  }, []);
  useEffect(() => { const s = load(); latest.current = s; setState(s); }, []);

  const notify = useCallback((message: string, bad?: boolean) => {
    clearTimeout(timer.current); setToast({ message, bad });
    timer.current = setTimeout(() => setToast(null), 6000);
  }, []);
  const run = useCallback<Store['run']>((action, done) => {
    try {
      save({ ...latest.current!, db: action(latest.current!.db) });
      if (done) notify(done);
      return null;
    } catch (e) { return e instanceof Error ? e.message : 'Something went wrong. Try again.'; }
  }, [notify, save]);
  const signIn = useCallback((session: Session) => {
    const { db } = latest.current!;
    // Opening an invitation is what makes an invited person active.
    const users = db.users.map((u) => (session?.kind === 'admin' && u.id === session.id && u.status === 'invited' ? { ...u, status: 'active' as const } : u));
    save({ db: { ...db, users }, session });
  }, [save]);
  const reset = useCallback(() => { save({ db: seed(), session: latest.current!.session }); notify('Sample data is back to how it started.'); }, [notify, save]);

  if (!state) return <div className="boot" role="status">Loading…</div>;
  const { db, session } = state;
  const me = session?.kind === 'referrer' ? db.referrers.find((r) => r.id === session.id) : undefined;
  const user = session?.kind === 'admin' ? db.users.find((u) => u.id === session.id) : undefined;
  return (
    <Context.Provider value={{ db, session, me, user, run, signIn, reset, notify }}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">{toast && <div className="toast" data-bad={toast.bad || undefined}>{toast.message}</div>}</div>
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context)!;
/** For pages inside /portal: the signed-in agent or referrer. */
export const useMe = () => { const s = useStore(); return { ...s, me: s.me! }; };
/** For pages inside /admin: the signed-in user and what they may do. */
export function useAdmin() {
  const s = useStore(); const user = s.user!;
  return { ...s, user, may: (p: string, c?: CompanyId) => can(user, p, c), covers: (c: CompanyId) => inScope(user, c) };
}
