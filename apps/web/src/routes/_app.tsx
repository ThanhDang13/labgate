import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppSidebar } from "@labgate/web/components/app-sidebar";
import { ModeToggle } from "@labgate/web/components/theme/mode-toggle";
import { ScrollArea } from "@yasa/react-ui/components/ui/scroll-area";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger
} from "@yasa/react-ui/components/ui/sidebar";
import { TooltipProvider } from "@yasa/react-ui/components/ui/tooltip";
import { getMeOptions } from "@labgate/web/lib/tanstack/options/auth";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.fetchQuery(getMeOptions()).catch(() => {
      throw redirect({ to: "/login" });
    });
    const admin = user.roles.includes("SUPER_ADMIN");
    if (!admin && !user.roles.includes("INSTRUCTOR")) throw redirect({ to: "/login" });
    return { user, admin };
  },
  component: AppLayout
});

function AppLayout() {
  const { user, admin } = Route.useRouteContext();
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar admin={admin} />
        <SidebarInset className="h-svh min-w-0 flex-col overflow-hidden bg-muted/20">
          <header className="bg-background/95 z-10 flex min-h-16 shrink-0 items-center gap-3 border-b px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-8">
            <SidebarTrigger className="size-9" />
            <div className="ml-auto flex min-w-0 items-center gap-3">
              <span className="hidden truncate text-sm font-medium sm:inline">{user.fullname}</span>
              <ModeToggle />
            </div>
          </header>
          <ScrollArea className="min-h-0 flex-1">
            <main className="mx-auto w-full max-w-screen-2xl space-y-8 p-4 sm:p-6 lg:p-8">
              <Outlet />
            </main>
          </ScrollArea>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
