import { createFileRoute } from "@tanstack/react-router";
import { AdminUserNewView } from "#/modules/users/components/admin-user-new-view";

export const Route = createFileRoute("/admin/users/new")({
  component: AdminUserNewView,
});
