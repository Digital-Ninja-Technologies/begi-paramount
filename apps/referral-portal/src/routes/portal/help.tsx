import { createFileRoute } from "@tanstack/react-router";
import { HelpView } from "#/modules/portal/components/help-view";

export const Route = createFileRoute("/portal/help")({
  component: HelpView,
});
