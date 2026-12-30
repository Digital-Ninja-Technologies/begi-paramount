import { createFileRoute } from "@tanstack/react-router";
import { AdminUsersView } from "#/modules/users/components/admin-users-view";

export const Route = createFileRoute("/admin/users/")({
  component: AdminUsersView,
});
