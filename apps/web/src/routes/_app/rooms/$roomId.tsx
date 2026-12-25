import { createFileRoute, Link, notFound, Outlet } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, FlaskConical } from "lucide-react";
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
    <section className="lg-box lg-section">
      <h1 className="lg-section-title">{title}</h1>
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
    <>
      <Link
        to="/rooms"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Danh sách phòng
      </Link>
      <section className="lg-box lg-section">
        <div className="flex flex-wrap items-center gap-4">
          <FlaskConical className="lg-room-icon" aria-hidden="true" />
          <div className="lg-head min-w-0">
            <div>
              <h1>{room.name}</h1>
              <p>
                {room.building} · Tầng {room.floor}
              </p>
            </div>
          </div>
        </div>
        <nav aria-label="Phòng" className="lg-tabs">
          {tabs
            .filter(({ to }) => admin || to !== "/rooms/$roomId/managers")
            .map(({ to, name }) => (
              <Link
                key={to}
                to={to}
                params={{ roomId }}
                activeOptions={{ exact: true }}
                className="lg-tab"
                activeProps={{ className: "lg-tab-active" }}
              >
                {name}
              </Link>
            ))}
        </nav>
      </section>
      <Outlet />
    </>
  );
}
