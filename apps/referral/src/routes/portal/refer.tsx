import { createFileRoute } from "@tanstack/react-router";
import { ReferClientView } from "#/modules/portal/components/refer-client-view";

export const Route = createFileRoute("/portal/refer")({
  component: ReferClientView,
});
