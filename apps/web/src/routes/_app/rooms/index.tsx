import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { Plus, Building2, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@yasa/react-ui/components/ui/card";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Dialog, DialogContent } from "@yasa/react-ui/components/ui/dialog";
import { ScrollArea } from "@yasa/react-ui/components/ui/scroll-area";
import { Pagination } from "@labgate/web/components/pagination";
import { RoomEditor, statusLabels } from "@labgate/web/components/room-editor";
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
      <h1 className="text-2xl font-semibold tracking-tight">Phòng thực hành</h1>
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {admin ? "Tổng số phòng" : "Phòng bạn quản lý"}: {meta.totalCount}
        </p>
        {admin && (
          <Button onClick={() => setEditing(true)}>
            <Plus />
            Thêm phòng
          </Button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((room) => (
          <Link
            key={room.id}
            className="group text-left"
            to="/rooms/$roomId"
            params={{ roomId: room.id }}
          >
            <Card className="h-full border-border/70 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-md">
              <CardContent className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="bg-muted text-muted-foreground grid size-10 place-items-center rounded-lg">
                    <Building2 className="size-5" />
                  </span>
                  <Badge variant={room.status === "ACTIVE" ? "secondary" : "outline"}>
                    {statusLabels[room.status]}
                  </Badge>
                </div>
                <div className="mt-6">
                  <h2 className="text-lg font-semibold tracking-tight">{room.name}</h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Building2 className="size-4" />
                    {room.building} · Tầng {room.floor}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between border-t pt-4 text-sm font-medium">
                  <span className="text-muted-foreground">Xem vận hành phòng</span>
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </CardContent>
            </Card>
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
