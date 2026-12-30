import { createFileRoute } from "@tanstack/react-router";
import { PortalDashboardView } from "#/modules/portal/components/portal-dashboard-view";

export const Route = createFileRoute("/portal/")({
  component: PortalDashboardView,
});
