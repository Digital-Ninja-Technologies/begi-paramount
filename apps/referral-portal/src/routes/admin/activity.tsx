import { createFileRoute } from "@tanstack/react-router";
import { AdminActivityView } from "#/modules/activity/components/admin-activity-view";

export const Route = createFileRoute("/admin/activity")({
  component: AdminActivityView,
});
