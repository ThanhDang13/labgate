import { createFileRoute } from "@tanstack/react-router";
import { DeviceAuditLogs } from "@labgate/web/components/devices";
import { deviceAuditLogsOptions } from "@labgate/web/lib/tanstack/options/equipment";

export const Route = createFileRoute("/_app/devices/audit-logs")({
  loader: ({ context }) =>
    context.queryClient.prefetchQuery(
      deviceAuditLogsOptions({ pageIndex: 0, pageSize: 10, order: "desc", sortBy: "timestamp" })
    ),
  component: DeviceAuditLogsPage
});

function DeviceAuditLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Vận hành thiết bị</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Nhật ký thiết bị</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Theo dõi đăng ký, thu hồi và các thay đổi của thiết bị trên toàn hệ thống.
        </p>
      </div>
      <DeviceAuditLogs />
    </div>
  );
}
