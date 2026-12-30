import { createFileRoute } from "@tanstack/react-router";
import { AdminReferralDetailView } from "#/modules/referrals/components/admin-referral-detail-view";

export const Route = createFileRoute("/admin/referrals/$id")({
  component: AdminReferralDetailRoute,
});

function AdminReferralDetailRoute() {
  const { id } = Route.useParams();
  return <AdminReferralDetailView id={id} />;
}
