import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "#/modules/portal/components/profile-view";

export const Route = createFileRoute("/portal/profile")({
  component: ProfileView,
});
