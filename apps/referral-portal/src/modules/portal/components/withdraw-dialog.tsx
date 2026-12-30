import {
  balance,
  maskAccount,
  naira,
  requestWithdrawal,
  toKobo,
} from "@begi-paramount/domain";
import { useState } from "react";
import { Field, FormDialog } from "#/components/ui";
import { useMe } from "#/lib/store";

export function WithdrawDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { db, me, run } = useMe();
  const { available } = balance(db, me.id);
  const [amount, setAmount] = useState("");

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Withdraw commission"
      confirm="Request withdrawal"
      text={
        <p>
          You have {naira(available)} available. Begi finance checks every
          request before paying it.
        </p>
      }
      submit={() => {
        const kobo = toKobo(amount);
        return kobo
          ? run(
              (d) => requestWithdrawal(d, me.id, kobo),
              `You asked to withdraw ${naira(kobo)}. We will tell you when it is reviewed.`,
            )
          : "Enter the amount as a number, such as 50,000.";
      }}
    >
      <Field
        label="Amount in naira"
        hint={`Smallest withdrawal: ${naira(db.settings.minWithdrawal)}`}
      >
        {(p) => (
          <input
            {...p}
            inputMode="decimal"
            placeholder="50,000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        )}
      </Field>
      <button
        type="button"
        className="link-btn"
        style={{ justifySelf: "start" }}
        onClick={() => setAmount(String(available / 100))}
      >
        Withdraw everything
      </button>
      {me.bank && (
        <p>
          Paid to {me.bank.accountName}, {me.bank.bankName},{" "}
          {maskAccount(me.bank.accountNumber)}
        </p>
      )}
    </FormDialog>
  );
}
