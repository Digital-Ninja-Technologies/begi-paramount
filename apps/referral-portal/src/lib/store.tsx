import {
  type AdminUser,
  type CompanyId,
  can,
  type Db,
  inScope,
  type Referrer,
  seed,
} from "@begi-paramount/domain";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Review version: data lives in this browser only. When the external backend
 * is connected, module `api.ts` + `query-options.ts` replace this store.
 */
type Session = { kind: "referrer" | "admin"; id: string } | null;

interface State {
  db: Db;
  session: Session;
}

interface Store extends State {
  me?: Referrer;
  user?: AdminUser;
  run: (action: (db: Db) => Db, done?: string) => string | null;
  signIn: (s: Session) => void;
  reset: () => void;
  notify: (message: string, bad?: boolean) => void;
}

const KEY = "begi-referral-review-v3";
const Context = createContext<Store | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch {
    // Storage blocked or damaged: start again from sample data
  }
  return { db: seed(), session: null };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [toast, setToast] = useState<{ message: string; bad?: boolean } | null>(
    null,
  );
  const latest = useRef<State | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const save = useCallback((next: State) => {
    latest.current = next;
    setState(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Keep working in memory
    }
  }, []);

  useEffect(() => {
    const s = load();
    latest.current = s;
    setState(s);
    return () => clearTimeout(timer.current);
  }, []);

  const notify = useCallback((message: string, bad?: boolean) => {
    clearTimeout(timer.current);
    setToast({ message, bad });
    timer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  const run = useCallback<Store["run"]>(
    (action, done) => {
      try {
        if (!latest.current) return "App is still loading. Try again.";
        save({ ...latest.current, db: action(latest.current.db) });
        if (done) notify(done);
        return null;
      } catch (e) {
        return e instanceof Error
          ? e.message
          : "Something went wrong. Try again.";
      }
    },
    [notify, save],
  );

  const signIn = useCallback(
    (session: Session) => {
      if (!latest.current) return;
      const { db } = latest.current;
      // Opening an invitation is what makes an invited person active.
      const users = db.users.map((u) =>
        session?.kind === "admin" &&
        u.id === session.id &&
        u.status === "invited"
          ? { ...u, status: "active" as const }
          : u,
      );
      save({ db: { ...db, users }, session });
    },
    [save],
  );

  const reset = useCallback(() => {
    if (!latest.current) return;
    save({ db: seed(), session: latest.current.session });
    notify("Sample data is back to how it started.");
  }, [notify, save]);

  if (!state) {
    return (
      <div className="boot" role="status">
        Loading…
      </div>
    );
  }

  const { db, session } = state;
  const me =
    session?.kind === "referrer"
      ? db.referrers.find((r) => r.id === session.id)
      : undefined;
  const user =
    session?.kind === "admin"
      ? db.users.find((u) => u.id === session.id)
      : undefined;

  return (
    <Context.Provider
      value={{ db, session, me, user, run, signIn, reset, notify }}
    >
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">
        {toast && (
          <div className="toast" data-bad={toast.bad || undefined}>
            {toast.message}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider.");
  return ctx;
}

/** For pages inside /portal: the signed-in agent or referrer. */
export function useMe() {
  const s = useStore();
  if (!s.me) {
    throw new Error("useMe must be used when signed in as a referrer.");
  }
  return { ...s, me: s.me };
}

/** For pages inside /admin: the signed-in user and what they may do. */
export function useAdmin() {
  const s = useStore();
  if (!s.user) {
    throw new Error("useAdmin must be used when signed in as an admin.");
  }
  const user = s.user;
  return {
    ...s,
    user,
    may: (p: string, c?: CompanyId) => can(user, p, c),
    covers: (c: CompanyId) => inScope(user, c),
  };
}
