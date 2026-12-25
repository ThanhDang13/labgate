import { createFileRoute } from "@tanstack/react-router";
import { DeviceAuditLogs } from "@labgate/web/components/devices";
import { PageHeader } from "@labgate/web/components/management/shared";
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
    <>
      <PageHeader
        title="Nhật ký thiết bị"
        description="Theo dõi đăng ký, thu hồi và các thay đổi của thiết bị trên toàn hệ thống."
      />
      <DeviceAuditLogs />
    </>
  );
}
