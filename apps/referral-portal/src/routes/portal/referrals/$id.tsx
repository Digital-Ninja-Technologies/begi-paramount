import { createFileRoute } from "@tanstack/react-router";
import { MyReferralDetailView } from "#/modules/portal/components/my-referral-detail-view";

export const Route = createFileRoute("/portal/referrals/$id")({
  component: MyReferralDetailRoute,
});

function MyReferralDetailRoute() {
  const { id } = Route.useParams();
  return <MyReferralDetailView id={id} />;
}
