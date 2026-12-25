import { createFileRoute } from "@tanstack/react-router";
import { AccessLogs } from "@labgate/web/components/access-logs";
import { accessLogsOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/$roomId/logs")({
  loader: ({ context, params }) =>
    context.queryClient.prefetchQuery(accessLogsOptions(context.user.id, params.roomId, 0)),
  component: RoomLogsPage
});

function RoomLogsPage() {
  const { user } = Route.useRouteContext();
  const { roomId } = Route.useParams();
  return <AccessLogs key={roomId} userId={user.id} roomId={roomId} title="Nhật ký ra vào" />;
}
