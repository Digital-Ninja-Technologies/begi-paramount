import { createFileRoute } from "@tanstack/react-router";
import { AdminSettingsView } from "#/modules/settings/components/admin-settings-view";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsView,
});
