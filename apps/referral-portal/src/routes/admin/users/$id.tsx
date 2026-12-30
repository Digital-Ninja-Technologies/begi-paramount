import { createFileRoute } from "@tanstack/react-router";
import { AdminUserDetailView } from "#/modules/users/components/admin-user-detail-view";

export const Route = createFileRoute("/admin/users/$id")({
  component: AdminUserDetailRoute,
});

function AdminUserDetailRoute() {
  const { id } = Route.useParams();
  return <AdminUserDetailView id={id} />;
}
