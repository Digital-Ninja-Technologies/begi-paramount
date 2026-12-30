import { adminReferrersSearchSchema } from "@begi-paramount/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { AdminReferrersView } from "#/modules/referrers/components/admin-referrers-view";

export const Route = createFileRoute("/admin/referrers/")({
  validateSearch: adminReferrersSearchSchema,
  component: AdminReferrersRoute,
});

function AdminReferrersRoute() {
  const { status } = Route.useSearch();
  return <AdminReferrersView initialStatus={status} />;
}
