import { signUp } from "@begi-paramount/domain";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { Gate } from "#/components/gate";
import { ErrorNote, Field } from "#/components/ui";
import { useStore } from "#/lib/store";

export function SignUpView() {
  const { db, run, signIn } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [showTerms, setShowTerms] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    let id = "";
    const refused = run((d) => {
      const next = signUp(d, {
        name: text("name"),
        phone: text("phone"),
        email: text("email"),
        organisation: text("organisation"),
        type: text("type") === "public" ? "public" : "agent",
        terms: f.has("terms"),
      });
      id = next.referrers[next.referrers.length - 1].id;
      return next;
    });
    if (refused) return setError(refused);
    signIn({ kind: "referrer", id });
    void navigate({ to: "/portal" });
  };

  return (
    <Gate>
      <div>
        <h2>Create your account</h2>
        <p className="muted">
          Begi checks every new account before it can send referrals.
        </p>
      </div>
      <form className="form" onSubmit={submit} noValidate>
        <fieldset>
          <legend>How will you work with us?</legend>
          <div className="choices">
            <label className="choice">
              <input type="radio" name="type" value="agent" defaultChecked />
              <span>
                Agent
                <small>I bring tenders, supply deals and contracts</small>
              </span>
            </label>
            <label className="choice">
              <input type="radio" name="type" value="public" />
              <span>
                Referrer
                <small>I recommend Begi to people I know</small>
              </span>
            </label>
          </div>
        </fieldset>
        <Field label="Full name">
          {(p) => (
            <input
              {...p}
              name="name"
              autoComplete="name"
              placeholder="Your first and last name"
            />
          )}
        </Field>
        <Field label="Organisation (optional)">
          {(p) => (
            <input
              {...p}
              name="organisation"
              autoComplete="organization"
              placeholder="Company name"
            />
          )}
        </Field>
        <Field label="Phone number">
          {(p) => (
            <input
              {...p}
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+234 800 000 0000"
            />
          )}
        </Field>
        <Field label="Email address">
          {(p) => (
            <input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
            />
          )}
        </Field>
        <label className="check">
          <input type="checkbox" name="terms" />
          <span>
            I accept the referral terms.{" "}
            <button
              type="button"
              className="link-btn"
              aria-expanded={showTerms}
              onClick={() => setShowTerms(!showTerms)}
            >
              {showTerms ? "Hide terms" : "Read terms"}
            </button>
          </span>
        </label>
        {showTerms && (
          <p className="note" style={{ whiteSpace: "pre-line" }}>
            {db.settings.terms}
          </p>
        )}
        <ErrorNote>{error}</ErrorNote>
        <div className="actions">
          <button type="submit" className="btn">
            Create account
          </button>
        </div>
      </form>
      <p>
        Already have an account? <Link to="/">Sign in</Link>
      </p>
    </Gate>
  );
}
