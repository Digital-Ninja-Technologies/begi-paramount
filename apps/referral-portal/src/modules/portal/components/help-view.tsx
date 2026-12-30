import { COMPANIES, naira, ruleText } from "@begi-paramount/domain";
import { PageHead, Section, Table } from "#/components/ui";
import { useMe } from "#/lib/store";

export function HelpView() {
  const { db } = useMe();
  const rules = COMPANIES.filter((c) =>
    db.settings.activeCompanies.includes(c.id),
  ).flatMap((c) =>
    db.rules
      .filter((r) => r.companyId === c.id && !r.activeTo)
      .map((r) => ({ ...r, company: c })),
  );

  return (
    <>
      <PageHead
        title="Help"
        text="How referrals work and what each company pays."
      />
      <Section
        title="Commission rates"
        text="A referral keeps the rate that applied on the day you sent it."
      >
        <Table
          label="Commission rates"
          rows={rules}
          empty={null}
          cols={[
            { head: "Company", cell: (r) => r.company.name },
            { head: "Applies to", cell: (r) => r.service ?? "All services" },
            {
              head: "Commission",
              cell: (r) => (
                <strong>
                  {ruleText(r)}
                  {r.type === "percentage" ? " of the invoice" : " per invoice"}
                </strong>
              ),
            },
            {
              head: "Paid on",
              cell: (r) =>
                r.months
                  ? `Every invoice for ${r.months} months`
                  : "First invoice",
            },
            {
              head: "Most you can earn",
              cell: (r) => (r.cap ? `${naira(r.cap)} per invoice` : "No limit"),
            },
          ]}
        />
      </Section>
      <Section title="Common questions">
        <div className="stack" style={{ maxWidth: 760 }}>
          {db.settings.faqs.map((f, i) => (
            <div key={`${f.q}-${i}`}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Terms">
        <p style={{ whiteSpace: "pre-line" }}>{db.settings.terms}</p>
      </Section>
    </>
  );
}
