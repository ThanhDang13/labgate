import { createFileRoute } from "@tanstack/react-router";
import { RoomManagers } from "@labgate/web/components/room-managers";
import { requireAdmin } from "@labgate/web/lib/tanstack/require-admin";
import { roomManagersOptions, usersOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/$roomId/managers")({
  beforeLoad: requireAdmin,
  loader: async ({ context: { queryClient }, params }) => {
    await Promise.all([
      queryClient.prefetchQuery(roomManagersOptions(params.roomId)),
      queryClient.prefetchQuery(
        usersOptions({
          role: "INSTRUCTOR",
          sortBy: "fullname",
          order: "asc",
          pageIndex: 0,
          pageSize: 50
        })
      )
    ]);
  },
  component: ManagersPage
});

function ManagersPage() {
  const { roomId } = Route.useParams();
  return <RoomManagers key={roomId} roomId={roomId} />;
}
