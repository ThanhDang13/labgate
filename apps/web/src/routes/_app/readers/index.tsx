import { createFileRoute } from "@tanstack/react-router";
import { CreateReaderDialog, Readers } from "@labgate/web/components/readers";
import { PageHeader } from "@labgate/web/components/management/shared";
import { requireAdmin } from "@labgate/web/lib/tanstack/require-admin";
import { readersOptions, equipmentRoomOptions } from "@labgate/web/lib/tanstack/options/equipment";

export const Route = createFileRoute("/_app/readers/")({
  beforeLoad: requireAdmin,
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.prefetchQuery(readersOptions()),
      queryClient.prefetchQuery(equipmentRoomOptions())
    ]);
  },
  component: ReadersPage
});

function ReadersPage() {
  return (
    <>
      <PageHeader title="Đầu đọc" description="Quản lý các đầu đọc kiểm soát ra vào của hệ thống.">
        <CreateReaderDialog />
      </PageHeader>
      <Readers />
    </>
  );
}
