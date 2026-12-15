import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { requireAdmin } from "@labgate/web/lib/tanstack/require-admin";

export const Route = createFileRoute("/_app/devices")({
  beforeLoad: requireAdmin,
  component: DevicesLayout
});

function DevicesLayout() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Thiết bị</h1>
      <nav aria-label="Thiết bị" className="flex gap-4 border-b pb-2 text-sm">
        <Link
          to="/devices/unlock-requests"
          activeProps={{ className: "font-semibold underline underline-offset-8" }}
        >
          Yêu cầu mở khóa
        </Link>
        <Link
          to="/devices/audit-logs"
          activeProps={{ className: "font-semibold underline underline-offset-8" }}
        >
          Nhật ký thiết bị
        </Link>
      </nav>
      <Outlet />
    </>
  );
}
