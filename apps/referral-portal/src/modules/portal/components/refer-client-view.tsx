import {
  addReferral,
  COMPANIES,
  type CompanyId,
  company,
  toKobo,
} from "@begi-paramount/domain";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { Empty, ErrorNote, Field, PageHead, Section } from "#/components/ui";
import { useMe } from "#/lib/store";
import { ShareLinks } from "./share-links";

export function ReferClientView() {
  const { db, me, run } = useMe();
  const navigate = useNavigate();
  const open = COMPANIES.filter((c) =>
    db.settings.activeCompanies.includes(c.id),
  );
  const [co, setCo] = useState<CompanyId>(open[0]?.id ?? "paramount");
  const [error, setError] = useState<string | null>(null);
  const c = company(co);
  const deal = co === "paramount";

  if (me.status !== "active") {
    return (
      <>
        <PageHead title="Refer a client" />
        <Empty title="You cannot send referrals yet">
          <p>Your account must be approved and active first.</p>
          <Link to="/portal">Go to dashboard</Link>
        </Empty>
      </>
    );
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const value = text("value") ? toKobo(text("value")) : undefined;
    if (value === null) {
      return setError(
        "Enter the estimated value as a number, such as 5,000,000.",
      );
    }
    const refused = run(
      (d) =>
        addReferral(d, me.id, {
          companyId: co,
          clientName: text("client"),
          organisation: text("organisation"),
          phone: text("phone"),
          email: text("email"),
          service: text("service"),
          estimatedValue: value,
          notes: text("notes"),
          documents: f
            .getAll("documents")
            .filter((x): x is File => x instanceof File && !!x.name)
            .map((x) => x.name),
          consent: f.has("consent"),
        }),
      "Referral sent. You can follow it here.",
    );
    if (refused) return setError(refused);
    void navigate({ to: "/portal/referrals" });
  };

  return (
    <>
      <PageHead
        title="Refer a client"
        text="Fill in what you know. The company contacts the client and you see each step."
      />
      <form
        className="form"
        style={{ maxWidth: 820 }}
        onSubmit={submit}
        noValidate
      >
        {open.length > 1 && (
          <fieldset>
            <legend>Which company is this for?</legend>
            <div className="choices">
              {open.map((x) => (
                <label key={x.id} className="choice">
                  <input
                    type="radio"
                    name="company"
                    checked={co === x.id}
                    onChange={() => setCo(x.id)}
                  />
                  {x.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Field label={c.serviceLabel} wide={!deal}>
          {(p) => (
            <select {...p} key={co} name="service" defaultValue="">
              <option value="" disabled>
                Choose one
              </option>
              {c.services.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </Field>
        {deal && (
          <Field label="Estimated value in naira (optional)">
            {(p) => (
              <input
                {...p}
                name="value"
                inputMode="decimal"
                placeholder="5,000,000"
              />
            )}
          </Field>
        )}
        <Field label="Client’s name">
          {(p) => (
            <input {...p} name="client" placeholder="Who should we speak to?" />
          )}
        </Field>
        <Field label="Organisation (optional)">
          {(p) => (
            <input
              {...p}
              name="organisation"
              placeholder="Company, agency or institution"
            />
          )}
        </Field>
        <Field label="Client’s phone number">
          {(p) => (
            <input
              {...p}
              name="phone"
              type="tel"
              placeholder="+234 800 000 0000"
            />
          )}
        </Field>
        <Field label="Client’s email (optional)">
          {(p) => (
            <input
              {...p}
              name="email"
              type="email"
              placeholder="client@company.com"
            />
          )}
        </Field>
        <Field
          wide
          label={deal ? "Describe the opportunity" : "Notes (optional)"}
        >
          {(p) => (
            <textarea
              {...p}
              name="notes"
              placeholder={
                deal
                  ? "What they need, quantity, location, and the deadline if there is one"
                  : "Anything that helps us before we call"
              }
            />
          )}
        </Field>
        {deal && (
          <Field
            wide
            label="Documents (optional)"
            hint="Specification, tender notice or bill of quantities. In this review version only the file name is kept."
          >
            {(p) => (
              <input
                {...p}
                name="documents"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png"
              />
            )}
          </Field>
        )}
        <label className="check">
          <input type="checkbox" name="consent" />
          <span>The client agreed that {c.short} can contact them.</span>
        </label>
        <ErrorNote>{error}</ErrorNote>
        <div className="actions">
          <button type="submit" className="btn">
            Send referral
          </button>
        </div>
      </form>
      <Section
        title="Or share your link"
        text="When someone enquires through your link, the referral is added for you."
      >
        <ShareLinks />
      </Section>
    </>
  );
}
