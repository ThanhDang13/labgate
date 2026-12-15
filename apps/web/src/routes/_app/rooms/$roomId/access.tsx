import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RoomAccess } from "@labgate/web/components/room-access";
import { roomAccessOptions, roomOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/$roomId/access")({
  loader: ({ context, params }) =>
    context.queryClient.prefetchQuery(roomAccessOptions(params.roomId)),
  component: AccessPage
});

function AccessPage() {
  const { user } = Route.useRouteContext();
  const { roomId } = Route.useParams();
  const { data: room } = useSuspenseQuery(roomOptions(user.id, roomId));
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Quyền vào phòng</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Cấp, theo dõi và thu hồi quyền truy cập của người dùng vào {room.name}.
        </p>
      </div>
      <RoomAccess key={roomId} roomId={roomId} roomName={room.name} />
    </section>
  );
}
