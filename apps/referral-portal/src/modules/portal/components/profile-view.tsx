import {
  date,
  maskAccount,
  REFERRER_TYPE,
  saveBank,
} from "@begi-paramount/domain";
import { useState } from "react";
import { Empty, Field, FormDialog, PageHead, Section } from "#/components/ui";
import { useMe } from "#/lib/store";

export function ProfileView() {
  const { me, run } = useMe();
  const [open, setOpen] = useState(false);

  return (
    <>
      <PageHead title="Profile and bank" />
      <div className="stack" style={{ maxWidth: 720 }}>
        <dl className="facts">
          <div>
            <dt>Name</dt>
            <dd>{me.name}</dd>
          </div>
          {me.organisation && (
            <div>
              <dt>Organisation</dt>
              <dd>{me.organisation}</dd>
            </div>
          )}
          <div>
            <dt>Phone</dt>
            <dd>{me.phone}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{me.email}</dd>
          </div>
          <div>
            <dt>Account type</dt>
            <dd>{REFERRER_TYPE[me.type]}</dd>
          </div>
          <div>
            <dt>Referral code</dt>
            <dd>{me.code}</dd>
          </div>
          <div>
            <dt>Joined</dt>
            <dd>{date(me.createdAt)}</dd>
          </div>
        </dl>
        <Section
          title="Bank account"
          text="Commission is paid to this account."
          actions={
            me.bank &&
            me.status === "active" && (
              <button
                type="button"
                className="btn line"
                onClick={() => setOpen(true)}
              >
                Change account
              </button>
            )
          }
        >
          {me.bank ? (
            <dl className="facts">
              <div>
                <dt>Bank</dt>
                <dd>{me.bank.bankName}</dd>
              </div>
              <div>
                <dt>Account name</dt>
                <dd>{me.bank.accountName}</dd>
              </div>
              <div>
                <dt>Account number</dt>
                <dd>{maskAccount(me.bank.accountNumber)}</dd>
              </div>
            </dl>
          ) : (
            <Empty title="No bank account yet">
              <p>
                {me.status === "active"
                  ? "Add one so you can withdraw your commission."
                  : "You can add one when your account is approved."}
              </p>
              {me.status === "active" && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setOpen(true)}
                >
                  Add bank account
                </button>
              )}
            </Empty>
          )}
        </Section>
      </div>
      <FormDialog
        open={open}
        onClose={() => setOpen(false)}
        title={me.bank ? "Change bank account" : "Add bank account"}
        confirm="Save account"
        text={
          <p>For your safety, withdrawals pause for 48 hours after you save.</p>
        }
        submit={(f) =>
          run(
            (d) =>
              saveBank(d, me.id, {
                bankName: String(f.get("bank")),
                accountNumber: String(f.get("number")).trim(),
                accountName: String(f.get("name")),
              }),
            "Bank account saved. Withdrawals open again in 48 hours.",
          )
        }
      >
        <Field label="Bank">
          {(p) => <input {...p} name="bank" placeholder="Name of your bank" />}
        </Field>
        <Field label="Account number">
          {(p) => (
            <input
              {...p}
              name="number"
              inputMode="numeric"
              maxLength={10}
              placeholder="10 digits"
            />
          )}
        </Field>
        <Field label="Account name">
          {(p) => (
            <input
              {...p}
              name="name"
              placeholder="As it appears at your bank"
            />
          )}
        </Field>
      </FormDialog>
    </>
  );
}
