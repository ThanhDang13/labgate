import { bindNavigator } from "@labgate/web/lib/tanstack/navigation";
import { getQueryClient } from "@labgate/web/lib/tanstack/query-client";
import { QueryClientProvider } from "@tanstack/react-query";
import { routeTree } from "@labgate/web/routeTree.gen";
import { createRouter } from "@tanstack/react-router";
import { ThemeProvider } from "@labgate/web/components/theme/theme-provider";

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    context: { queryClient: getQueryClient() },
    defaultPreload: "intent",
    defaultStaleTime: Infinity
  });

  if (typeof window !== "undefined") {
    bindNavigator((to, replace) => {
      void router.navigate({ to, replace });
    });
  }

  return router;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="theme">
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
