import { adminReferralsSearchSchema } from "@begi-paramount/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { AdminReferralsView } from "#/modules/referrals/components/admin-referrals-view";

export const Route = createFileRoute("/admin/referrals/")({
  validateSearch: adminReferralsSearchSchema,
  component: AdminReferralsRoute,
});

function AdminReferralsRoute() {
  const { view } = Route.useSearch();
  return <AdminReferralsView initialView={view} />;
}
