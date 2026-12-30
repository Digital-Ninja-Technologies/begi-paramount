import {
  addRule,
  COMPANIES,
  type CommissionRule,
  type CompanyId,
  company,
  date,
  endRule,
  naira,
  ruleText,
} from "@begi-paramount/domain";
import { useState } from "react";
import { readCommission } from "#/components/commission";
import { Need } from "#/components/shell";
import {
  type Col,
  Empty,
  Field,
  FormDialog,
  PageHead,
  Section,
  Table,
  Two,
} from "#/components/ui";
import { useAdmin } from "#/lib/store";

export function AdminRulesView() {
  return (
    <Need any={["rules.view"]}>
      <Rules />
    </Need>
  );
}

function Rules() {
  const { db, user, may, run, covers } = useAdmin();
  const [adding, setAdding] = useState(false);
  const [ending, setEnding] = useState<CommissionRule | null>(null);
  const companies = COMPANIES.filter((c) => covers(c.id));
  const [co, setCo] = useState<CompanyId>(companies[0]?.id ?? "paramount");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [repeat, setRepeat] = useState(false);
  const rules = db.rules.filter((r) => covers(r.companyId));
  const live = rules.filter((r) => !r.activeTo);
  const ended = rules.filter((r) => r.activeTo);

  const cols: Col<CommissionRule>[] = [
    {
      head: "Company",
      cell: (r) => (
        <Two a={company(r.companyId).short} b={r.service ?? "All services"} />
      ),
      main: true,
    },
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
        r.months ? `Every invoice for ${r.months} months` : "First invoice",
    },
    { head: "Limit", cell: (r) => (r.cap ? naira(r.cap) : "None") },
  ];

  return (
    <>
      <PageHead
        title="Commission rules"
        text="The commission each company pays. A new rule applies only to referrals sent after you add it. To set a different commission for one referral, open that referral."
        actions={
          may("rules.create") && (
            <button
              type="button"
              className="btn"
              onClick={() => setAdding(true)}
            >
              Add rule
            </button>
          )
        }
      />
      <Table
        label="Current rules"
        rows={live}
        empty={
          <Empty title="No rules yet">
            <p>Without a rule, a paid referral cannot earn commission.</p>
          </Empty>
        }
        cols={[
          ...cols,
          { head: "Since", cell: (r) => date(r.activeFrom) },
          ...(may("rules.delete")
            ? [
                {
                  head: "Action",
                  cell: (r: CommissionRule) => (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => setEnding(r)}
                    >
                      End rule
                    </button>
                  ),
                },
              ]
            : []),
        ]}
      />
      {ended.length > 0 && (
        <Section
          title="Ended rules"
          text="Still used for referrals sent while they applied."
        >
          <Table
            label="Ended rules"
            rows={ended}
            empty={null}
            cols={[
              ...cols,
              {
                head: "Ended",
                cell: (r) => (r.activeTo ? date(r.activeTo) : "–"),
              },
            ]}
          />
        </Section>
      )}

      <FormDialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Add commission rule"
        confirm="Add rule"
        text={
          <p>It replaces the current rule for the same company and service.</p>
        }
        submit={(f) => {
          const text = (k: string) => String(f.get(k) ?? "").trim();
          const c = readCommission(f, type);
          if (typeof c === "string") return c;
          return run(
            (d) =>
              addRule(d, user.id, {
                companyId: co,
                service: text("service") || undefined,
                ...c,
                months: repeat ? Number(text("months")) || -1 : 0,
              }),
            "Rule added.",
          );
        }}
      >
        <Field label="Company">
          {(p) => (
            <select
              {...p}
              value={co}
              onChange={(e) => setCo(e.target.value as CompanyId)}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Applies to">
          {(p) => (
            <select {...p} key={co} name="service" defaultValue="">
              <option value="">All services</option>
              {company(co).services.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Type">
          {(p) => (
            <select
              {...p}
              value={type}
              onChange={(e) =>
                setType(e.target.value as "percentage" | "fixed")
              }
            >
              <option value="percentage">Percentage of the invoice</option>
              <option value="fixed">Fixed amount</option>
            </select>
          )}
        </Field>
        <Field label={type === "fixed" ? "Amount in naira" : "Percentage"}>
          {(p) => (
            <input
              {...p}
              name="value"
              inputMode="decimal"
              placeholder={type === "fixed" ? "50,000" : "2.5"}
            />
          )}
        </Field>
        <Field label="Paid on">
          {(p) => (
            <select
              {...p}
              value={repeat ? "repeat" : "first"}
              onChange={(e) => setRepeat(e.target.value === "repeat")}
            >
              <option value="first">First invoice only</option>
              <option value="repeat">
                Every invoice for a number of months
              </option>
            </select>
          )}
        </Field>
        {repeat && (
          <Field label="Months">
            {(p) => (
              <input {...p} name="months" inputMode="numeric" placeholder="6" />
            )}
          </Field>
        )}
        <Field label="Limit per invoice in naira (optional)">
          {(p) => (
            <input
              {...p}
              name="cap"
              inputMode="decimal"
              placeholder="1,000,000"
            />
          )}
        </Field>
      </FormDialog>

      <FormDialog
        open={!!ending}
        onClose={() => setEnding(null)}
        danger
        title="End this rule?"
        confirm="End rule"
        text={
          ending && (
            <p>
              New {company(ending.companyId).short} referrals
              {ending.service ? ` for ${ending.service}` : ""} will stop using
              it. Earlier referrals keep it.
            </p>
          )
        }
        submit={() =>
          ending
            ? run((d) => endRule(d, user.id, ending.id), "Rule ended.")
            : null
        }
      />
    </>
  );
}
