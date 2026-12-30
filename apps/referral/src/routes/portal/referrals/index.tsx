import { createFileRoute } from "@tanstack/react-router";
import { portalReferralsSearchSchema } from "@workspace/schemas";
import { MyReferralsView } from "#/modules/portal/components/my-referrals-view";

export const Route = createFileRoute("/portal/referrals/")({
  validateSearch: portalReferralsSearchSchema,
  component: MyReferralsRoute,
});

function MyReferralsRoute() {
  const { stage } = Route.useSearch();
  return <MyReferralsView initialStage={stage} />;
}
