import { createFileRoute } from "@tanstack/react-router";
import { AdminRulesView } from "#/modules/rules/components/admin-rules-view";

export const Route = createFileRoute("/admin/rules")({
  component: AdminRulesView,
});
