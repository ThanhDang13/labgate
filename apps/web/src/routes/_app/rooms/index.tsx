import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { ArrowUpRight, FlaskConical, Plus } from "lucide-react";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Dialog, DialogContent } from "@yasa/react-ui/components/ui/dialog";
import { ScrollArea } from "@yasa/react-ui/components/ui/scroll-area";
import { Pagination } from "@labgate/web/components/pagination";
import { PageHeader, StatusBadge } from "@labgate/web/components/management/shared";
import { RoomEditor, statusLabels, statusTones } from "@labgate/web/components/room-editor";
import { roomsOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/")({
  validateSearch: z.object({ page: z.number().int().nonnegative().optional() }),
  loaderDeps: ({ search }) => ({ page: search.page ?? 0 }),
  loader: ({ context: { user, admin, queryClient }, deps }) =>
    queryClient.prefetchQuery(roomsOptions(user.id, admin, deps.page)),
  component: Rooms
});

function Rooms() {
  const { user, admin } = Route.useRouteContext();
  const { page = 0 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState(false);
  const rooms = useQuery(roomsOptions(user.id, admin, page));
  if (rooms.isPending)
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground" aria-busy="true">
        Đang tải phòng thực hành…
      </div>
    );
  if (rooms.isError)
    return (
      <Button variant="outline" onClick={() => rooms.refetch()}>
        Không tải được phòng. Thử lại!!!!!!
      </Button>
    );
  const { data, meta } = rooms.data;
  return (
    <>
      <PageHeader
        title="Phòng thực hành"
        description={`${admin ? "Tổng số phòng" : "Phòng bạn quản lý"}: ${meta.totalCount}`}
      >
        {admin && (
          <Button variant="outline" className="lg-accent" onClick={() => setEditing(true)}>
            <Plus />
            Thêm phòng
          </Button>
        )}
      </PageHeader>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((room) => (
          <Link key={room.id} className="lg-lit" to="/rooms/$roomId" params={{ roomId: room.id }}>
            <article className="lg-box lg-room">
              <div className="flex items-start justify-between gap-4">
                <FlaskConical className="lg-room-icon" aria-hidden="true" />
                <StatusBadge tone={statusTones[room.status]} label={statusLabels[room.status]} />
              </div>
              <h2>{room.name}</h2>
              <p className="text-muted-foreground">
                {room.building} · Tầng {room.floor}
              </p>
              <p className="mt-auto flex items-center justify-between border-t pt-4 text-sm font-semibold">
                Xem vận hành phòng
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </p>
            </article>
          </Link>
        ))}
      </div>
      {!data.length && (
        <p>{admin ? "Chưa có phòng." : "Bạn chưa được phân công quản lý phòng nào."}</p>
      )}
      <Pagination
        page={page}
        pages={meta.totalPages}
        onChange={(page) => navigate({ search: { page } })}
      />
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-hidden p-0 sm:max-w-2xl" showCloseButton={false}>
          <ScrollArea className="max-h-[calc(100svh-2rem)]">
            <RoomEditor onClose={() => setEditing(false)} />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
