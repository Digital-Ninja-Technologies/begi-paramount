import { Need } from "#/components/shell";
import { PersonForm } from "./person-form";

export function AdminUserNewView() {
  return (
    <Need any={["users.manage"]}>
      <PersonForm />
    </Need>
  );
}
