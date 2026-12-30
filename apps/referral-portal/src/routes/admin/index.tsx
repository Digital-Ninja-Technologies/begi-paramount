import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboardView } from "#/modules/admin-dashboard/components/admin-dashboard-view";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardView,
});
