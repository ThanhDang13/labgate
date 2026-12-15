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
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Nhật ký ra vào</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Mọi lượt quẹt thẻ vào phòng này, bao gồm cả lượt được cấp và bị từ chối.
        </p>
      </div>
      <AccessLogs key={roomId} userId={user.id} roomId={roomId} />
    </section>
  );
}
