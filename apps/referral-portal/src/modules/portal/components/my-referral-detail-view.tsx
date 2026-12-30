import { company, date, naira, termsFor } from "@begi-paramount/domain";
import { Payments, termsText } from "#/components/commission";
import { Trail } from "#/components/trail";
import { Empty, PageHead, ReferralPill, Section } from "#/components/ui";
import { useMe } from "#/lib/store";

export function MyReferralDetailView({ id }: { id: string }) {
  const { db, me } = useMe();
  const back = { href: "/portal/referrals", label: "My referrals" };
  const r = db.referrals.find((x) => x.id === id && x.referrerId === me.id);

  if (!r) {
    return (
      <>
        <PageHead title="Referral not found" back={back} />
        <Empty title="This is not one of your referrals" />
      </>
    );
  }

  const terms = termsFor(db, r);
  const closed = r.status === "lost" || r.status === "not_eligible";

  return (
    <>
      <PageHead
        back={back}
        title={r.organisation || r.clientName}
        text={`${r.id}, sent ${date(r.createdAt)}`}
        actions={<ReferralPill r={r} />}
      />
      {r.flag && (
        <p className="note" data-tone="warn">
          We are checking whether this client is already known to{" "}
          {company(r.companyId).short}. We will update you here.
        </p>
      )}
      <div className="cols">
        <Section title="Progress">
          <Trail r={r} />
        </Section>
        <div>
          <Section title="Details">
            <dl className="facts">
              <div>
                <dt>Client</dt>
                <dd>{r.clientName}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{r.phone}</dd>
              </div>
              {r.email && (
                <div>
                  <dt>Email</dt>
                  <dd>{r.email}</dd>
                </div>
              )}
              <div>
                <dt>Company</dt>
                <dd>{company(r.companyId).name}</dd>
              </div>
              <div>
                <dt>{company(r.companyId).serviceLabel}</dt>
                <dd>{r.service}</dd>
              </div>
              {r.estimatedValue && (
                <div>
                  <dt>Estimated value</dt>
                  <dd>{naira(r.estimatedValue)}</dd>
                </div>
              )}
              {r.notes && (
                <div>
                  <dt>Description</dt>
                  <dd>{r.notes}</dd>
                </div>
              )}
              {r.documents.length > 0 && (
                <div>
                  <dt>Documents</dt>
                  <dd>{r.documents.join(", ")}</dd>
                </div>
              )}
            </dl>
          </Section>
          <Section title="Commission">
            {terms && !closed && (
              <p className="muted" style={{ marginBottom: "0.75rem" }}>
                {termsText(terms)}
              </p>
            )}
            {db.earnings.some((e) => e.referralId === r.id) ? (
              <Payments db={db} r={r} />
            ) : (
              <p className="muted">
                {closed
                  ? "This referral does not earn commission."
                  : "Commission appears here when the client pays. If they pay in parts, so does the commission."}
              </p>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
