import { createFileRoute, Outlet } from "@tanstack/react-router";
import DashboardCatchBoundary from "#/components/catch-boundary";
import { Shell } from "#/components/shell";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  errorComponent: DashboardCatchBoundary,
});

function AdminLayout() {
  return (
    <Shell kind="admin">
      <Outlet />
    </Shell>
  );
}
