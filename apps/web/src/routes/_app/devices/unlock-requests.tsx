import { createFileRoute } from "@tanstack/react-router";
import { DeviceUnlockRequests } from "@labgate/web/components/devices";
import { PageHeader } from "@labgate/web/components/management/shared";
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
    <>
      <PageHeader
        title="Yêu cầu mở khóa"
        description="Xem xét các yêu cầu đăng ký lại thiết bị trước khi cấp quyền tạo khóa mới."
      />
      <DeviceUnlockRequests />
    </>
  );
}
