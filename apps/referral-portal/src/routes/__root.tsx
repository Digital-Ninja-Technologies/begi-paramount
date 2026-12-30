import { Button } from "@begi-paramount/ui/components/button";
import { Toaster } from "@begi-paramount/ui/components/toast";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { AlertCircle } from "lucide-react";
import nprogress from "nprogress";
import { useEffect } from "react";
import "#/styles/app.css";

nprogress.configure({ showSpinner: false, minimum: 0.15 });

interface ReferralRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<ReferralRouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: GlobalErrorPage,
});

function RootLayout() {
  const isLoading = useRouterState({ select: (s) => s.isLoading });

  useEffect(() => {
    if (isLoading) nprogress.start();
    else nprogress.done();
  }, [isLoading]);

  return (
    <>
      <Outlet />
      <Toaster />
      {import.meta.env.DEV && (
        <TanStackDevtools
          config={{ position: "bottom-right" }}
          plugins={[
            {
              name: "TanStack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            {
              name: "TanStack Query",
              render: <ReactQueryDevtoolsPanel />,
            },
          ]}
        />
      )}
    </>
  );
}

function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-7xl font-extrabold tracking-tight text-brand-navy sm:text-8xl">
        404
      </h1>
      <h2 className="mt-4 text-xl font-bold text-brand-navy sm:text-2xl">
        Page not found
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The portal page you are looking for does not exist.
      </p>
      <Button
        size="lg"
        className="mt-8"
        nativeButton={false}
        render={<Link to="/" />}
      >
        Back to sign in
      </Button>
    </div>
  );
}

function GlobalErrorPage({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  const message =
    error instanceof Error
      ? error.message
      : "An unexpected error occurred while loading this page.";
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-[#fde8e6] text-[#8a2216]">
        <AlertCircle className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-extrabold text-brand-navy sm:text-3xl">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
      <div className="mt-8 flex items-center gap-3">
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
