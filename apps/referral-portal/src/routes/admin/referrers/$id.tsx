import { createFileRoute } from "@tanstack/react-router";
import { AdminReferrerDetailView } from "#/modules/referrers/components/admin-referrer-detail-view";

export const Route = createFileRoute("/admin/referrers/$id")({
  component: AdminReferrerDetailRoute,
});

function AdminReferrerDetailRoute() {
  const { id } = Route.useParams();
  return <AdminReferrerDetailView id={id} />;
}
