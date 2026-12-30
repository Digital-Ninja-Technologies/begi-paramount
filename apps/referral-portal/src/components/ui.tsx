import {
  csv,
  type EarningStatus,
  logExport,
  REFERRAL_STATUS,
  type Referral,
  type Tone,
  WITHDRAWAL_STATUS,
  type WithdrawalStatus,
} from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  CircleDot,
  Clock,
  Download,
  Flag,
  X,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useAdmin } from "#/lib/store";

const TONE_ICON = {
  neutral: CircleDot,
  info: Clock,
  good: Check,
  warn: CircleAlert,
  bad: X,
};

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  const Icon = TONE_ICON[tone];
  return (
    <span className="pill" data-tone={tone}>
      <Icon size={14} strokeWidth={2.5} aria-hidden />
      {children}
    </span>
  );
}

export function ReferralPill({ r, flags }: { r: Referral; flags?: boolean }) {
  if (r.flag) {
    return flags ? (
      <span className="pill" data-tone="warn">
        <Flag size={14} strokeWidth={2.5} aria-hidden />
        Needs review
      </span>
    ) : (
      <Pill tone="neutral">Being checked</Pill>
    );
  }
  const s = REFERRAL_STATUS[r.status];
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export const WithdrawalPill = ({ status }: { status: WithdrawalStatus }) => (
  <Pill tone={WITHDRAWAL_STATUS[status].tone}>
    {WITHDRAWAL_STATUS[status].label}
  </Pill>
);

const EARNING: Record<EarningStatus, [string, Tone]> = {
  pending: ["Pending", "warn"],
  available: ["Available", "good"],
  requested: ["In a withdrawal", "info"],
  withdrawn: ["Withdrawn", "neutral"],
  reversed: ["Reversed", "bad"],
};

export const EarningPill = ({ status }: { status: EarningStatus }) => (
  <Pill tone={EARNING[status][1]}>{EARNING[status][0]}</Pill>
);

export function PageHead({
  title,
  text,
  back,
  actions,
}: {
  title: ReactNode;
  text?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div>
        {back && (
          <Link className="back" to={back.href}>
            <ArrowLeft size={16} aria-hidden />
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </header>
  );
}

export function Section({
  title,
  text,
  actions,
  children,
}: {
  title: string;
  text?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {text && <p>{text}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export const Empty = ({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) => (
  <div className="empty">
    <strong>{title}</strong>
    {children && <div>{children}</div>}
  </div>
);

export interface Col<T> {
  head: string;
  cell: (row: T) => ReactNode;
  num?: boolean;
  main?: boolean;
  hideEmpty?: (row: T) => boolean;
}

/** A table on wide screens, a list of labelled rows on a phone. */
export function Table<T extends { id: string }>({
  label,
  rows,
  cols,
  href,
  empty,
}: {
  label: string;
  rows: T[];
  cols: Col<T>[];
  href?: (row: T) => string;
  empty: ReactNode;
}) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <>{empty}</>;
  const shown = all ? rows : rows.slice(0, 25);
  return (
    <>
      <div className="table-wrap">
        <table className="table" data-links={href ? true : undefined}>
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.head} scope="col" data-num={c.num || undefined}>
                  {c.head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                {cols.map((c, i) => (
                  <td
                    key={c.head}
                    data-label={c.head}
                    data-num={c.num || undefined}
                    data-main={c.main || i === 0 || undefined}
                    data-blank={c.hideEmpty?.(row) || undefined}
                  >
                    {i === 0 && href ? (
                      <Link className="row-link" to={href(row)}>
                        {c.cell(row)}
                      </Link>
                    ) : (
                      c.cell(row)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown.length && (
        <button type="button" className="btn line" onClick={() => setAll(true)}>
          Show all {rows.length}
        </button>
      )}
    </>
  );
}

export const Two = ({ a, b }: { a: ReactNode; b?: ReactNode }) => (
  <span className="two">
    <span>{a}</span>
    {b && <small>{b}</small>}
  </span>
);

export function Field({
  label,
  hint,
  children,
  wide,
}: {
  label: string;
  hint?: ReactNode;
  children: (p: { id: string; "aria-describedby"?: string }) => ReactNode;
  wide?: boolean;
}) {
  const id = useId();
  return (
    <div className="field" data-wide={wide || undefined}>
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-describedby": hint ? `${id}-hint` : undefined })}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  title,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  label: string;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      title={title}
      onClick={() => onChange(!checked)}
    >
      <i />
    </button>
  );
}

export const ErrorNote = ({ children }: { children?: ReactNode }) =>
  children ? (
    <p className="note" data-tone="bad" role="alert">
      {children}
    </p>
  ) : null;

export const Tabs = <T extends string>({
  value,
  onChange,
  items,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { id: T; label: string; count?: number }[];
  label: string;
}) => (
  <div className="tabs" role="group" aria-label={label}>
    {items.map((t) => (
      <button
        key={t.id}
        type="button"
        aria-pressed={value === t.id}
        onClick={() => onChange(t.id)}
      >
        {t.label}
        {t.count !== undefined && <span>{t.count}</span>}
      </button>
    ))}
  </div>
);

/** A dialog with one form in it. `submit` returns an error to show, or null to close. */
export function FormDialog({
  open,
  onClose,
  title,
  text,
  confirm,
  danger,
  submit,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  text?: ReactNode;
  confirm: string;
  danger?: boolean;
  submit: (data: FormData) => string | null;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) {
      setError(null);
      ref.current?.showModal();
    } else {
      ref.current?.close();
    }
  }, [open]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const refused = submit(new FormData(e.currentTarget));
    setError(refused);
    if (!refused) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onClose={onClose}
    >
      {open && (
        <form onSubmit={onSubmit} noValidate>
          <h2 id={titleId}>{title}</h2>
          {text && <div className="dialog-text">{text}</div>}
          {children}
          <ErrorNote>{error}</ErrorNote>
          <div className="actions">
            <button
              type="submit"
              className="btn"
              data-danger={danger || undefined}
            >
              {confirm}
            </button>
            <button type="button" className="btn line" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

/** One measure over time. Hover, focus or tap a bar for its exact value; the table holds the same numbers. */
export function BarChart({
  title,
  data,
  format,
  short,
}: {
  title: string;
  data: { label: string; long: string; value: number }[];
  format: (n: number) => string;
  short: (n: number) => string;
}) {
  const [on, setOn] = useState<number | null>(null);
  const peak = Math.max(...data.map((d) => d.value), 1);
  const unit = 10 ** Math.floor(Math.log10(peak));
  const top =
    [1, 2, 2.5, 5, 10].map((m) => m * unit).find((m) => m >= peak) ?? peak;
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <div className="plot" onPointerLeave={() => setOn(null)}>
        {[1, 0.5, 0].map((g) => (
          <div key={g} className="grid-line" style={{ bottom: `${g * 100}%` }}>
            <span>{g ? short(top * g) : "₦0"}</span>
          </div>
        ))}
        <div className="bars">
          {data.map((d, i) => (
            <button
              key={d.long}
              type="button"
              className="bar"
              aria-label={`${d.long}: ${format(d.value)}`}
              data-on={on === i || undefined}
              onPointerEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onBlur={() => setOn(null)}
              onClick={() => setOn(i)}
            >
              <i style={{ height: `${(d.value / top) * 100}%` }} />
              {on === i && (
                <span
                  className="tip"
                  data-end={i > data.length - 3 || undefined}
                >
                  <b>{format(d.value)}</b>
                  {d.long}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="x-axis" aria-hidden>
        {data.map((d) => (
          <span key={d.long}>{d.label}</span>
        ))}
      </div>
      <details>
        <summary>Show as a table</summary>
        <table className="table plain">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col" data-num>
                Commission
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.long}>
                <td>{d.long}</td>
                <td data-num>{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

export function ExportButton({
  permission,
  name,
  rows,
}: {
  permission: string;
  name: string;
  rows: () => (string | number)[][];
}) {
  const { may, run, user, notify } = useAdmin();
  if (!may(permission)) return null;
  const save = () => {
    const refused = run(
      (db) => logExport(db, user.id, permission, name),
      `${name} exported.`,
    );
    if (refused) return notify(refused, true);
    const url = URL.createObjectURL(
      new Blob(["\ufeff", csv(rows())], { type: "text/csv;charset=utf-8" }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `${name.toLowerCase().replace(/\W+/g, "-")}.csv`,
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <button type="button" className="btn line" onClick={save}>
      <Download size={18} aria-hidden />
      Export CSV
    </button>
  );
}
