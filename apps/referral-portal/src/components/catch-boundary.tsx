import { Button } from "@begi-paramount/ui/components/button";
import { type ErrorComponentProps, Link } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";

export default function DashboardCatchBoundary({
  error,
  reset,
}: ErrorComponentProps) {
  const message =
    error instanceof Error
      ? error.message
      : "An unexpected error occurred while loading this page.";

  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-[#fde8e6] text-[#8a2216]">
        <AlertCircle className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-extrabold text-brand-navy">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset} size="lg">
          Try again
        </Button>
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link to="/" />}
        >
          Go to sign in
        </Button>
      </div>
    </div>
  );
}
