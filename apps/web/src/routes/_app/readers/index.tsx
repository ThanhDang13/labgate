import { createFileRoute } from "@tanstack/react-router";
import { Readers } from "@labgate/web/components/readers";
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
      <h1 className="text-2xl font-semibold tracking-tight">Đầu đọc</h1>
      <Readers />
    </>
  );
}
