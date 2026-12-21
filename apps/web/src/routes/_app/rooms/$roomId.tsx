import { createFileRoute, Link, notFound, Outlet } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Building2 } from "lucide-react";
import { z } from "zod";
import { ROOM_ACCESS_FORBIDDEN, roomOptions } from "@labgate/web/lib/tanstack/options/rooms";

export const Route = createFileRoute("/_app/rooms/$roomId")({
  beforeLoad: async ({ context, params }) => {
    if (!z.uuid().safeParse(params.roomId).success) throw notFound();
    await context.queryClient.ensureQueryData(roomOptions(context.user.id, params.roomId));
  },
  component: RoomLayout,
  notFoundComponent: () => <RoomUnavailable title="Không tìm thấy phòng" />,
  errorComponent: ({ error }) => (
    <RoomUnavailable
      title={
        typeof error === "object" &&
        error !== null &&
        "message" in error &&
        error.message === ROOM_ACCESS_FORBIDDEN
          ? "Bạn không có quyền xem phòng này"
          : "Không thể tải thông tin phòng"
      }
    />
  )
});

function RoomUnavailable({ title }: { title: string }) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      <Link
        to="/rooms"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Về danh sách phòng
      </Link>
    </section>
  );
}

const tabs = [
  { to: "/rooms/$roomId", name: "Tổng quan" },
  { to: "/rooms/$roomId/access", name: "Quyền vào phòng" },
  { to: "/rooms/$roomId/managers", name: "Quản lý" },
  { to: "/rooms/$roomId/logs", name: "Nhật ký" }
] as const;

function RoomLayout() {
  const { admin, user } = Route.useRouteContext();
  const { roomId } = Route.useParams();
  const { data: room } = useSuspenseQuery(roomOptions(user.id, roomId));
  return (
    <div className="space-y-6">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Danh sách phòng
      </Link>
      <section className="rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <span className="bg-muted text-muted-foreground grid size-11 shrink-0 place-items-center rounded-lg">
            <Building2 className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">Quản lý phòng thực hành</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{room.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {room.building} · Tầng {room.floor}
            </p>
          </div>
        </div>
        <nav aria-label="Phòng" className="mt-6 flex flex-wrap gap-2 border-t pt-4">
          {tabs
            .filter(({ to }) => admin || to !== "/rooms/$roomId/managers")
            .map(({ to, name }) => (
              <Link
                key={to}
                to={to}
                params={{ roomId }}
                activeOptions={{ exact: true }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" }}
              >
                {name}
              </Link>
            ))}
        </nav>
      </section>
      <Outlet />
    </div>
  );
}
