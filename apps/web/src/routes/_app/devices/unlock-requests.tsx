import { createFileRoute } from "@tanstack/react-router";
import { DeviceUnlockRequests } from "@labgate/web/components/devices";
import { deviceUnlockRequestsOptions } from "@labgate/web/lib/tanstack/options/equipment";

export const Route = createFileRoute("/_app/devices/unlock-requests")({
  loader: ({ context }) =>
    context.queryClient.prefetchQuery(
      deviceUnlockRequestsOptions({ pageIndex: 0, pageSize: 10, order: "desc" })
    ),
  component: DeviceUnlockRequestsPage
});

function DeviceUnlockRequestsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Vận hành thiết bị</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Yêu cầu mở khóa</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Xem xét các yêu cầu đăng ký lại thiết bị trước khi cấp quyền tạo khóa mới.
        </p>
      </div>
      <DeviceUnlockRequests />
    </div>
  );
}
