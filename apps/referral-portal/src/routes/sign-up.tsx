import { createFileRoute } from "@tanstack/react-router";
import { SignUpView } from "#/modules/auth/components/sign-up-view";

export const Route = createFileRoute("/sign-up")({
  component: SignUpView,
});
