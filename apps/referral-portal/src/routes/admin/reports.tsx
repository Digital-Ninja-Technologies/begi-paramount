import { createFileRoute } from "@tanstack/react-router";
import { AdminReportsView } from "#/modules/reports/components/admin-reports-view";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReportsView,
});
