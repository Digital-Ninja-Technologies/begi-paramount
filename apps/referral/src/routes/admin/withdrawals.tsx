import { createFileRoute } from "@tanstack/react-router";
import { adminWithdrawalsSearchSchema } from "@workspace/schemas";
import { AdminWithdrawalsView } from "#/modules/withdrawals/components/admin-withdrawals-view";

export const Route = createFileRoute("/admin/withdrawals")({
  validateSearch: adminWithdrawalsSearchSchema,
  component: AdminWithdrawalsRoute,
});

function AdminWithdrawalsRoute() {
  const { status } = Route.useSearch();
  return <AdminWithdrawalsView initialStatus={status} />;
}
