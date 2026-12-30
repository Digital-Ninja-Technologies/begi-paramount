import { createFileRoute } from "@tanstack/react-router";
import { SignInView } from "#/modules/auth/components/sign-in-view";

export const Route = createFileRoute("/")({
  component: SignInView,
});
