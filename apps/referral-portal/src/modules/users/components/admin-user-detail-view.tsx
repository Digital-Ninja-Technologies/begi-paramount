import { dateTime, isSuper, setUserStatus } from "@begi-paramount/domain";
import { useState } from "react";
import { Need } from "#/components/shell";
import { Empty, FormDialog, PageHead, Section } from "#/components/ui";
import { useAdmin } from "#/lib/store";
import { PersonForm } from "./person-form";

export function AdminUserDetailView({ id }: { id: string }) {
  return (
    <Need any={["users.manage"]}>
      <One id={id} />
    </Need>
  );
}

function One({ id }: { id: string }) {
  const { db, user, run, may } = useAdmin();
  const [ask, setAsk] = useState(false);
  const back = { href: "/admin/users", label: "Users" };
  const u = db.users.find((x) => x.id === id);

  if (!u) {
    return (
      <>
        <PageHead title="Person not found" back={back} />
        <Empty title="That person does not exist" />
      </>
    );
  }
  if (u.id === user.id) {
    return (
      <>
        <PageHead title={u.name} back={back} />
        <Empty title="You cannot change your own access">
          <p>Ask another person who manages users.</p>
        </Empty>
      </>
    );
  }
  if (isSuper(u) && !isSuper(user)) {
    return (
      <>
        <PageHead title={u.name} back={back} />
        <Empty title="Only a super admin can change another super admin" />
      </>
    );
  }

  const history = db.audit.filter((a) => a.subject === u.name).slice(0, 8);
  const on = u.status !== "suspended";

  return (
    <>
      <PersonForm key={u.id} person={u} />
      <Section
        title={on ? "Suspend access" : "Restore access"}
        text={
          on
            ? "Signs them out and keeps their history."
            : "They can sign in again with the permissions above."
        }
      >
        <button
          type="button"
          className="btn line"
          data-danger={on || undefined}
          onClick={() => setAsk(true)}
        >
          {on ? `Suspend ${u.name}` : `Restore ${u.name}`}
        </button>
      </Section>
      {may("audit.view") && history.length > 0 && (
        <Section title="History">
          <ol className="trail">
            {history.map((a) => (
              <li key={a.id}>
                <strong>{a.action}</strong>
                {a.detail && (
                  <span>
                    {a.detail}
                    <br />
                  </span>
                )}
                <small>
                  {a.actor}, {dateTime(a.at)}
                </small>
              </li>
            ))}
          </ol>
        </Section>
      )}
      <FormDialog
        open={ask}
        onClose={() => setAsk(false)}
        danger={on}
        title={on ? `Suspend ${u.name}?` : `Restore ${u.name}?`}
        confirm={on ? "Suspend access" : "Restore access"}
        submit={() =>
          run(
            (d) => setUserStatus(d, user.id, u.id, on ? "suspended" : "active"),
            on
              ? `${u.name} can no longer sign in.`
              : `${u.name} can sign in again.`,
          )
        }
      />
    </>
  );
}
