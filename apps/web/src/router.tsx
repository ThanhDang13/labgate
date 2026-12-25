import { bindNavigator } from "@labgate/web/lib/tanstack/navigation";
import { getQueryClient } from "@labgate/web/lib/tanstack/query-client";
import { routeTree } from "@labgate/web/routeTree.gen";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { ThemeProvider } from "@labgate/web/components/theme/theme-provider";

export function getRouter() {
  const queryClient = getQueryClient();
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    context: { queryClient },
    defaultPreload: "intent",
    defaultStaleTime: Infinity
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  if (typeof window !== "undefined") {
    bindNavigator((to, replace) => {
      void router.navigate({ to, replace });
    });
  }

  return router;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="theme">
      {children}
    </ThemeProvider>
  );
}
