import { adminWithdrawalsSearchSchema } from "@begi-paramount/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { AdminWithdrawalsView } from "#/modules/withdrawals/components/admin-withdrawals-view";

export const Route = createFileRoute("/admin/withdrawals")({
  validateSearch: adminWithdrawalsSearchSchema,
  component: AdminWithdrawalsRoute,
});

function AdminWithdrawalsRoute() {
  const { status } = Route.useSearch();
  return <AdminWithdrawalsView initialStatus={status} />;
}
