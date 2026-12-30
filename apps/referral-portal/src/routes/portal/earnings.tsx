import { createFileRoute } from "@tanstack/react-router";
import { EarningsView } from "#/modules/portal/components/earnings-view";

export const Route = createFileRoute("/portal/earnings")({
  component: EarningsView,
});
