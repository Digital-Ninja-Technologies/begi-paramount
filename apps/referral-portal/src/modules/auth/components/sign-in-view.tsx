import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { Gate } from "#/components/gate";
import { ErrorNote, Field } from "#/components/ui";
import { useStore } from "#/lib/store";

export function SignInView() {
  const { db, session, signIn } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    if (session) {
      void navigate({
        to: session.kind === "admin" ? "/admin" : "/portal",
        replace: true,
      });
    }
  }, [session, navigate]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"))
      .trim()
      .toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    const agent = db.referrers.find((r) => r.email.toLowerCase() === email);
    if (user) signIn({ kind: "admin", id: user.id });
    else if (agent) signIn({ kind: "referrer", id: agent.id });
    else {
      setError(
        "No account uses that email address. Check it, or sign up as an agent.",
      );
    }
  };

  return (
    <Gate>
      <div>
        <h2>Sign in</h2>
        <p className="muted">For agents, referrers and the Begi team.</p>
      </div>
      <form className="stack" onSubmit={submit} noValidate>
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
        <ErrorNote>{error}</ErrorNote>
        <button type="submit" className="btn">
          Sign in
        </button>
      </form>
      <p className="note" data-tone="warn">
        This review version has no passwords. Use amaka.obi@example.com for an
        agent or folake.ade@example.com for a super admin, or choose anyone in
        the bar at the top.
      </p>
      <p>
        New here? <Link to="/sign-up">Sign up as an agent or referrer</Link>
      </p>
    </Gate>
  );
}
