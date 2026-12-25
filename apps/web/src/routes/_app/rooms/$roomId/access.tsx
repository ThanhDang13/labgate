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
  return <RoomAccess key={roomId} roomId={roomId} roomName={room.name} />;
}
