import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@yasa/react-ui/components/ui/select";
import { FlaskConical, LogIn, RefreshCw, Users } from "lucide-react";
import { AccessLogs } from "@labgate/web/components/access-logs";
import { PageHeader } from "@labgate/web/components/management/shared";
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
      value: rooms.data?.meta.totalCount,
      icon: FlaskConical,
    },
    ...(admin
      ? [
          {
            label: "Người dùng",
            value: users.data?.meta.totalCount,
            icon: Users,
          },
        ]
      : []),
    {
      label: admin ? "Lượt ra vào" : "Lượt ra vào phòng đã chọn",
      value: logs.data?.meta.totalCount,
      icon: LogIn,
    },
  ];
  return (
    <>
      <PageHeader title="Tổng quan" description="Theo dõi hoạt động ra vào và quản lý phòng thực hành.">
        <Select value={refreshInterval} onValueChange={setRefreshInterval}>
          <SelectTrigger aria-label="Tự động làm mới" className="w-60">
            <RefreshCw />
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
      </PageHeader>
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
      <div className="lg-stats">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="lg-lit">
            <div className="lg-box lg-stat">
              <div className="min-w-0">
                <p>{label}</p>
                <strong className="tabular-nums">{value ?? "—"}</strong>
              </div>
              <Icon aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
      {(rooms.isError || (admin && users.isError)) && (
        <p role="alert">Không tải được đầy đủ số liệu.</p>
      )}
      {!admin && rooms.isSuccess && !list.length && (
        <p>Bạn chưa được phân công quản lý phòng nào.</p>
      )}
      {(admin || selected) && (
        <AccessLogs
          userId={user.id}
          key={selected}
          roomId={selected}
          refetchInterval={refreshMs || false}
        />
      )}
    </>
  );
}
