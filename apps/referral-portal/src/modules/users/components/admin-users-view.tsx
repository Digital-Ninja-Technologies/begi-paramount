import { company, isCustom, isSuper, ROLES } from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { Need } from "#/components/shell";
import { PageHead, Pill, Table, Two } from "#/components/ui";
import { useAdmin } from "#/lib/store";

export function AdminUsersView() {
  return (
    <Need any={["users.manage"]}>
      <Users />
    </Need>
  );
}

function Users() {
  const { db, user } = useAdmin();
  return (
    <>
      <PageHead
        title="Users"
        text="Begi staff who can sign in here. Each person has their own permissions."
        actions={
          <Link className="btn" to="/admin/users/new">
            Add person
          </Link>
        }
      />
      <Table
        label="Users"
        rows={db.users}
        href={(u) => `/admin/users/${u.id}`}
        empty={null}
        cols={[
          {
            head: "Name",
            cell: (u) => (
              <Two
                a={u.id === user.id ? `${u.name} (you)` : u.name}
                b={u.email}
              />
            ),
          },
          { head: "Role", cell: (u) => ROLES[u.role].label },
          {
            head: "Permissions",
            cell: (u) =>
              isSuper(u) ? (
                "Full access"
              ) : isCustom(u) ? (
                <strong>Custom</strong>
              ) : (
                "Role default"
              ),
          },
          {
            head: "Companies",
            cell: (u) =>
              u.allCompanies
                ? "All"
                : u.companyIds.map((c) => company(c).short).join(", "),
          },
          {
            head: "Status",
            cell: (u) => (
              <Pill
                tone={
                  u.status === "active"
                    ? "good"
                    : u.status === "invited"
                      ? "info"
                      : "bad"
                }
              >
                {u.status === "active"
                  ? "Active"
                  : u.status === "invited"
                    ? "Invited"
                    : "Suspended"}
              </Pill>
            ),
          },
        ]}
      />
    </>
  );
}
