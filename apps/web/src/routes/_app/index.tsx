import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@yasa/react-ui/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@yasa/react-ui/components/ui/select";
import { DoorOpen, ListChecks, Users } from "lucide-react";
import { AccessLogs } from "@labgate/web/components/access-logs";
import { Pagination } from "@labgate/web/components/pagination";
import {
  roomsOptions,
  accessLogsOptions,
} from "@labgate/web/lib/tanstack/options/rooms";
import { usersOptions } from "@labgate/web/lib/tanstack/options/identity";

const userCountOptions = () =>
  usersOptions({
    pageIndex: 0,
    pageSize: 1,
    order: "desc",
    sortBy: "createdAt",
  });

const refreshIntervals = [
  { value: "0", label: "Tắt tự động làm mới" },
  { value: "30000", label: "Mỗi 30 giây" },
  { value: "60000", label: "Mỗi 1 phút" },
  { value: "300000", label: "Mỗi 5 phút" },
] as const;

export const Route = createFileRoute("/_app/")({
  loader: async ({ context: { queryClient, user, admin } }) => {
    const rooms = await queryClient.ensureQueryData(
      roomsOptions(user.id, admin, 0),
    );
    const roomId = admin ? undefined : rooms.data[0]?.id;
    await Promise.all([
      admin && queryClient.prefetchQuery(userCountOptions()),
      (admin || roomId) &&
        queryClient.prefetchQuery(accessLogsOptions(user.id, roomId, 0)),
    ]);
  },
  component: Dashboard,
});

function Dashboard() {
  const { user, admin } = Route.useRouteContext();
  const [roomPage, setRoomPage] = useState(0);
  const [refreshInterval, setRefreshInterval] = useState("300000");
  const rooms = useQuery(roomsOptions(user.id, admin, roomPage));
  const [roomId, setRoomId] = useState("");
  const users = useQuery({
    ...userCountOptions(),
    enabled: admin,
  });
  const list = rooms.data?.data ?? [];
  const selected = admin
    ? undefined
    : (list.find((room) => room.id === roomId)?.id ?? list[0]?.id);
  const logs = useQuery({
    ...accessLogsOptions(user.id, selected, 0),
    enabled: admin || Boolean(selected),
  });
  const refreshMs = Number(refreshInterval);

  useEffect(() => {
    if (!refreshMs) return;
    const intervalId = window.setInterval(() => {
      void rooms.refetch();
      if (admin) void users.refetch();
      if (admin || selected) void logs.refetch();
    }, refreshMs);
    return () => window.clearInterval(intervalId);
  }, [admin, logs.refetch, refreshMs, rooms.refetch, selected, users.refetch]);

  const metrics = [
    {
      label: admin ? "Phòng thực hành" : "Phòng được phân công",
      description: admin ? "Không gian đang quản lý" : "Khu vực bạn phụ trách",
      value: rooms.data?.meta.totalCount,
      icon: DoorOpen,
    },
    ...(admin
      ? [
          {
            label: "Người dùng",
            description: "Tài khoản trong hệ thống",
            value: users.data?.meta.totalCount,
            icon: Users,
          },
        ]
      : []),
    {
      label: admin ? "Lượt ra vào" : "Lượt ra vào phòng đã chọn",
      description: "Bản ghi có thể xem",
      value: logs.data?.meta.totalCount,
      icon: ListChecks,
    },
  ];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Bảng điều khiển
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Tổng quan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Theo dõi hoạt động và xử lý các thay đổi trong hệ thống.
          </p>
        </div>
        <div className="w-full sm:w-52">
          <label
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
            htmlFor="refresh-interval"
          >
            Tự động làm mới
          </label>
          <Select value={refreshInterval} onValueChange={setRefreshInterval}>
            <SelectTrigger id="refresh-interval">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {refreshIntervals.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {!admin && list.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Select value={selected ?? ""} onValueChange={setRoomId}>
              <SelectTrigger aria-label="Phòng">
                <SelectValue placeholder="Chọn phòng" />
              </SelectTrigger>
              <SelectContent>
                {list.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.name} · {room.building}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Pagination
            page={roomPage}
            pages={rooms.data?.meta.totalPages ?? 0}
            onChange={setRoomPage}
          />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(({ label, description, value, icon: Icon }) => (
          <Card
            key={label}
            className="overflow-hidden border-border/70 shadow-sm"
          >
            <CardContent className="flex items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">
                  {label}
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                  {value ?? "—"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {description}
                </p>
              </div>
              <span className="bg-muted text-muted-foreground grid size-10 shrink-0 place-items-center rounded-lg">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
      {(rooms.isError || (admin && users.isError)) && (
        <p role="alert">Không tải được đầy đủ số liệu.</p>
      )}
      {!admin && rooms.isSuccess && !list.length && (
        <p>Bạn chưa được phân công quản lý phòng nào.</p>
      )}
      {(admin || selected) && (
        <>
          <h2 className="font-semibold">Nhật ký gần đây</h2>
          <AccessLogs
            userId={user.id}
            key={selected}
            roomId={selected}
            refetchInterval={refreshMs || false}
          />
        </>
      )}
    </>
  );
}
