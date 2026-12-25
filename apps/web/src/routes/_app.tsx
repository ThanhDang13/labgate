import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppHeader } from "@labgate/web/components/app-header";
import { AppSidebar } from "@labgate/web/components/app-sidebar";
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
    <div className="lg-app dark">
      <div className="lg-shell">
        <AppHeader name={user.fullname} />
        <AppSidebar admin={admin} />
        <main className="lg-main lg-box">
          <div className="lg-scroll">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
