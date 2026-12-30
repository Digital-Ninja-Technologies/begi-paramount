import {
  ACTION_LABEL,
  ACTIONS,
  type AdminUser,
  ALL_PERMISSIONS,
  AREAS,
  COMPANIES,
  type CompanyId,
  changes,
  describe,
  grantable,
  isSuper,
  locked,
  ROLES,
  type RoleId,
  refuseUserChange,
  SENSITIVE,
  SPECIALS,
  saveUser,
  toggle,
  type UserInput,
} from "@begi-paramount/domain";
import { useNavigate } from "@tanstack/react-router";
import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { ErrorNote, Field, PageHead, Section, Switch } from "#/components/ui";
import { useAdmin } from "#/lib/store";

const sentence = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Add a person, or change one: details, role, companies, permissions, then a plain review. */
export function PersonForm({ person }: { person?: AdminUser }) {
  const { db, user, run, covers } = useAdmin();
  const navigate = useNavigate();
  const full = isSuper(user);
  const [v, setV] = useState<UserInput>(() =>
    person
      ? {
          id: person.id,
          name: person.name,
          phone: person.phone,
          email: person.email,
          role: person.role,
          permissions: person.permissions,
          allCompanies: person.allCompanies,
          companyIds: person.companyIds,
        }
      : {
          name: "",
          phone: "",
          email: "",
          role: "referral_manager",
          permissions: grantable(user, ROLES.referral_manager.defaults),
          allCompanies: full || user.allCompanies,
          companyIds: [],
        },
  );
  const [step, setStep] = useState<"edit" | "review">("edit");
  const [error, setError] = useState<string | null>(null);
  const [nextRole, setNextRole] = useState<RoleId | null>(null);
  const set = (x: Partial<UserInput>) => {
    setV((old) => ({ ...old, ...x }));
    setError(null);
  };

  const superRole = v.role === "super_admin";
  const defaults = ROLES[v.role].defaults;
  const list = superRole ? ALL_PERMISSIONS : v.permissions;
  const changed = superRole ? [] : changes(list, defaults);

  /** Load a set of permissions, leaving anything this admin cannot change exactly as it was. */
  const load = (wanted: string[]) => {
    const kept = (person?.permissions ?? []).filter(
      (p) => !grantable(user, [p]).length,
    );
    return ALL_PERMISSIONS.filter(
      (p) => kept.includes(p) || grantable(user, wanted).includes(p),
    );
  };
  const chooseRole = (role: RoleId) => {
    if (person && !superRole && role !== "super_admin") {
      setNextRole(role);
    } else {
      set({
        role,
        permissions: load(ROLES[role].defaults),
        ...(role === "super_admin" && { allCompanies: true, companyIds: [] }),
      });
    }
  };
  const flip = (p: string, on: boolean) =>
    set({ permissions: toggle(list, p, on) });
  const off = (p: string) => superRole || locked(user, list, p);
  const why = (p: string) =>
    superRole
      ? "A super admin always has full access"
      : off(p)
        ? "You can only change permissions you hold yourself"
        : undefined;

  const check = () => {
    if (!v.name.trim()) return "Enter their full name.";
    if (!v.phone.trim()) return "Enter their phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) {
      return "Enter a valid email address.";
    }
    if (!superRole && !v.allCompanies && !v.companyIds.length) {
      return "Choose at least one company.";
    }
    return refuseUserChange(db, user, {
      ...v,
      permissions: superRole
        ? (person?.permissions ?? grantable(user, ALL_PERMISSIONS))
        : v.permissions,
    });
  };
  const save = () => {
    const refused = run(
      (d) => saveUser(d, user.id, { ...v, permissions: list }),
      person
        ? `${v.name}’s access is updated.`
        : `${v.name} is added. They get an invitation once email is connected.`,
    );
    if (refused) {
      setError(refused);
      return;
    }
    void navigate({ to: "/admin/users" });
  };
  const back = { href: "/admin/users", label: "Users" };
  const where =
    superRole || v.allCompanies
      ? "all companies"
      : v.companyIds
          .map((c) => COMPANIES.find((x) => x.id === c)?.name ?? c)
          .join(" and ");

  if (step === "review") {
    const yes = ALL_PERMISSIONS.filter((p) => list.includes(p));
    const no = ALL_PERMISSIONS.filter((p) => !list.includes(p));
    const items = (l: string[]) =>
      [...l].sort(
        (a, b) => Number(SENSITIVE.has(b)) - Number(SENSITIVE.has(a)),
      );
    return (
      <>
        <PageHead
          title={`Check ${v.name}’s access`}
          text={`${ROLES[v.role].label} for ${where}. Sensitive permissions come first, on a yellow background.`}
        />
        <div className="cando">
          <div>
            <h2>{v.name.split(" ")[0]} can</h2>
            <ul>
              {items(yes).map((p) => (
                <li key={p} data-sensitive={SENSITIVE.has(p) || undefined}>
                  <Check size={18} strokeWidth={3} aria-hidden />
                  {sentence(describe(p))}
                </li>
              ))}
              {!yes.length && <li>Nothing yet</li>}
            </ul>
          </div>
          <div className="no">
            <h2>{v.name.split(" ")[0]} cannot</h2>
            <ul>
              {items(no).map((p) => (
                <li key={p} data-sensitive={SENSITIVE.has(p) || undefined}>
                  <X size={18} strokeWidth={3} aria-hidden />
                  {sentence(describe(p))}
                </li>
              ))}
              {!no.length && <li>Nothing is switched off</li>}
            </ul>
          </div>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <div className="savebar">
          <span className="muted">
            {person
              ? "The change applies straight away."
              : `The invitation goes to ${v.email.trim()}.`}
          </span>
          <div className="actions">
            <button
              type="button"
              className="btn line"
              onClick={() => setStep("edit")}
            >
              Go back and change
            </button>
            <button type="button" className="btn" onClick={save}>
              {person ? "Save access" : "Add person"}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead
        back={back}
        title={person ? person.name : "Add person"}
        text={
          person
            ? "Change what this person can see and do."
            : "Decide exactly what this person can see and do."
        }
      />
      <div className="form">
        <Field label="Full name">
          {(p) => (
            <input
              {...p}
              value={v.name}
              placeholder="First and last name"
              onChange={(e) => set({ name: e.target.value })}
            />
          )}
        </Field>
        <Field label="Phone number">
          {(p) => (
            <input
              {...p}
              type="tel"
              value={v.phone}
              placeholder="+234 800 000 0000"
              onChange={(e) => set({ phone: e.target.value })}
            />
          )}
        </Field>
        <Field label="Email address">
          {(p) => (
            <input
              {...p}
              type="email"
              value={v.email}
              placeholder="name@company.com"
              onChange={(e) => set({ email: e.target.value })}
            />
          )}
        </Field>
        <Field
          label="Role"
          hint={`${ROLES[v.role].help} The role only fills in the starting permissions.`}
        >
          {(p) => (
            <select
              {...p}
              value={v.role}
              onChange={(e) => chooseRole(e.target.value as RoleId)}
            >
              {(Object.keys(ROLES) as RoleId[])
                .filter((r) => full || r !== "super_admin")
                .map((r) => (
                  <option key={r} value={r}>
                    {ROLES[r].label}
                  </option>
                ))}
            </select>
          )}
        </Field>
        {nextRole && (
          <div
            className="note stack"
            role="alert"
            style={{ gridColumn: "1 / -1" }}
          >
            <div>
              <strong>
                Change role to {ROLES[nextRole].label.toLowerCase()}?
              </strong>
              <br />
              You can load that role’s starting permissions or keep what{" "}
              {person?.name.split(" ")[0]} has now.
            </div>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  set({
                    role: nextRole,
                    permissions: load(ROLES[nextRole].defaults),
                  });
                  setNextRole(null);
                }}
              >
                Load role permissions
              </button>
              <button
                type="button"
                className="btn line"
                onClick={() => {
                  set({ role: nextRole });
                  setNextRole(null);
                }}
              >
                Keep current permissions
              </button>
              <button
                type="button"
                className="btn line"
                onClick={() => setNextRole(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        <fieldset disabled={superRole}>
          <legend>Companies this covers</legend>
          <div className="choices">
            <label className="choice">
              <input
                type="radio"
                name="scope"
                checked={v.allCompanies || superRole}
                disabled={!full && !user.allCompanies}
                onChange={() => set({ allCompanies: true, companyIds: [] })}
              />
              All companies
            </label>
            <label className="choice">
              <input
                type="radio"
                name="scope"
                checked={!v.allCompanies && !superRole}
                disabled={!full && !user.allCompanies && v.allCompanies}
                onChange={() => set({ allCompanies: false })}
              />
              Selected companies
            </label>
          </div>
          {!v.allCompanies && !superRole && (
            <div className="choices" style={{ marginTop: "0.6rem" }}>
              {COMPANIES.map((c) => (
                <label key={c.id} className="choice">
                  <input
                    type="checkbox"
                    checked={v.companyIds.includes(c.id)}
                    disabled={!covers(c.id)}
                    onChange={(e) =>
                      set({
                        companyIds: (e.target.checked
                          ? [...v.companyIds, c.id]
                          : v.companyIds.filter(
                              (x) => x !== c.id,
                            )) as CompanyId[],
                      })
                    }
                  />
                  {c.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>
        {!person && (
          <Field
            wide
            label="Copy permissions from someone (optional)"
            hint="Use another person’s access as the starting point."
          >
            {(p) => (
              <select
                {...p}
                style={{ maxWidth: 420 }}
                value=""
                onChange={(e) => {
                  const from = db.users.find((u) => u.id === e.target.value);
                  if (!from) return;
                  const ids = from.companyIds.filter(covers);
                  const every =
                    from.allCompanies && (full || user.allCompanies);
                  set({
                    role: from.role,
                    permissions: load(from.permissions),
                    allCompanies: every,
                    companyIds: every ? [] : ids,
                  });
                }}
              >
                <option value="" disabled>
                  Choose a person
                </option>
                {db.users
                  .filter((u) => full || !isSuper(u))
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}, {ROLES[u.role].label.toLowerCase()}
                    </option>
                  ))}
              </select>
            )}
          </Field>
        )}
      </div>

      <Section
        title="Permissions"
        text={
          superRole
            ? "A super admin always has full access, so there is nothing to choose."
            : "Switch each one on or off for this person only."
        }
        actions={
          changed.length > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => set({ permissions: load(defaults) })}
            >
              <RotateCcw size={16} aria-hidden style={{ verticalAlign: -2 }} />{" "}
              Reset to {ROLES[v.role].label.toLowerCase()} default
            </button>
          )
        }
      >
        <div className="key">
          <span>
            <i />
            Sensitive permission
          </span>
          {!full && (
            <span>
              Faded switches are permissions you do not hold yourself, so you
              cannot change them.
            </span>
          )}
        </div>
        <div className="perm">
          <div className="perm-row perm-head" aria-hidden>
            <span>Area</span>
            {ACTIONS.map((a) => (
              <span key={a}>{ACTION_LABEL[a]}</span>
            ))}
          </div>
          {AREAS.map((area) => (
            <div
              key={area.id}
              className="perm-row"
              role="group"
              aria-label={area.label}
            >
              <div className="perm-area">
                <strong>{area.label}</strong>
                <small>{area.help}</small>
              </div>
              {ACTIONS.map((a) => {
                const p = `${area.id}.${a}`;
                if (!area.actions[a]) {
                  return (
                    <div key={a} className="perm-cell">
                      <em className="off" aria-hidden>
                        –
                      </em>
                    </div>
                  );
                }
                return (
                  <div
                    key={a}
                    className="perm-cell"
                    data-sensitive={SENSITIVE.has(p) || undefined}
                  >
                    <span>{ACTION_LABEL[a]}</span>
                    <Switch
                      label={sentence(describe(p))}
                      checked={list.includes(p)}
                      disabled={off(p)}
                      title={why(p)}
                      onChange={(on) => flip(p, on)}
                    />
                    {changed.includes(p) && (
                      <em className="changed">Changed</em>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Sensitive permissions"
        text="These touch money, private details or other people’s access."
      >
        <div className="special">
          {SPECIALS.map((s) => (
            <div key={s.id}>
              <div>
                <strong>{s.label}</strong>
                <small>{s.help}</small>
                {changed.includes(s.id) && <em className="changed">Changed</em>}
              </div>
              <Switch
                label={s.label}
                checked={list.includes(s.id)}
                disabled={off(s.id)}
                title={why(s.id)}
                onChange={(on) => flip(s.id, on)}
              />
            </div>
          ))}
        </div>
      </Section>

      <ErrorNote>{error}</ErrorNote>
      <div className="savebar">
        <span className="muted">
          {superRole
            ? "Full access"
            : changed.length
              ? `${changed.length} changed from the ${ROLES[v.role].label.toLowerCase()} default`
              : `Same as the ${ROLES[v.role].label.toLowerCase()} default`}
        </span>
        <div className="actions">
          <button
            type="button"
            className="btn line"
            onClick={() => void navigate({ to: "/admin/users" })}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const e = check();
              setError(e);
              if (!e) {
                setStep("review");
                window.scrollTo(0, 0);
              }
            }}
          >
            Review access
          </button>
        </div>
      </div>
    </>
  );
}
