import { createFileRoute, Outlet } from "@tanstack/react-router";
import DashboardCatchBoundary from "#/components/catch-boundary";
import { Shell } from "#/components/shell";

export const Route = createFileRoute("/portal")({
  component: PortalLayout,
  errorComponent: DashboardCatchBoundary,
});

function PortalLayout() {
  return (
    <Shell kind="referrer">
      <Outlet />
    </Shell>
  );
}
