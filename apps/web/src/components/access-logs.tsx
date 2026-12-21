import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Input } from "@yasa/react-ui/components/ui/input";
import type { accessLogsFn } from "@labgate/web/lib/api/rooms";
import { PersonLabel } from "@labgate/web/components/management/shared";
import { Pagination } from "@labgate/web/components/pagination";
import { accessLogsOptions } from "@labgate/web/lib/tanstack/options/rooms";
import { getAccessLogReason } from "@labgate/web/lib/access-log-reason";

export function AccessLogs({
  userId,
  roomId,
  refetchInterval,
}: {
  userId: string;
  roomId?: string;
  refetchInterval?: number | false;
}) {
  const [page, setPage] = useState(0);
  const [input, setInput] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const searchId = useId();
  const logs = useQuery({
    ...accessLogsOptions(userId, roomId, page, userSearch || undefined),
    refetchInterval,
  });
  const unsupported = !!userSearch && logs.isSuccess && logs.data.appliedUserSearch !== userSearch;

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setUserSearch(input.trim());
          setPage(0);
        }}
      >
        <div className="w-full sm:max-w-xs">
          <label
            htmlFor={searchId}
            className="mb-1.5 block text-sm font-medium"
          >
            Lọc theo người dùng
          </label>
          <Input
            id={searchId}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={120}
            placeholder="Nhập họ tên hoặc mã sinh viên"
          />
        </div>
        <Button type="submit" variant="outline">
          Lọc
        </Button>
        {(input || userSearch) && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInput("");
              setUserSearch("");
              setPage(0);
            }}
          >
            Xóa lọc
          </Button>
        )}
      </form>
      <div aria-live="polite">
        {userSearch && logs.isSuccess && !unsupported && (
          <p className="text-sm text-muted-foreground">
            {logs.data.meta.totalCount} lượt ra vào khớp với “{userSearch}”
          </p>
        )}
      </div>
      {logs.isPending ? (
        <div
          className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground"
          aria-busy="true"
        >
          Đang tải nhật ký ra vào…
        </div>
      ) : logs.isError ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <p role="alert" className="text-sm text-muted-foreground">
            Không thể tải nhật ký ra vào.
          </p>
          <Button variant="outline" onClick={() => logs.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : unsupported ? (
        <p
          role="status"
          className="rounded-xl border border-border/70 bg-card p-4 text-sm text-muted-foreground"
        >
          Cần cập nhật API để lọc nhật ký theo người dùng.
        </p>
      ) : (
        <AccessLogResults
          result={logs.data}
          page={page}
          setPage={setPage}
          filtered={!!userSearch}
        />
      )}
    </div>
  );
}

function AccessLogResults({
  result: { data, meta },
  page,
  setPage,
  filtered,
}: {
  result: Awaited<ReturnType<typeof accessLogsFn>>;
  page: number;
  setPage: (page: number) => void;
  filtered: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="divide-y divide-border/70">
          {data.map((log) => {
            const granted = log.decision === "GRANTED";
            return (
              <article
                key={log.id}
                className="grid gap-3 px-4 py-4 transition-colors hover:bg-muted/50 sm:px-5 md:grid-cols-[10rem_minmax(10rem,1fr)_minmax(12rem,1fr)_minmax(0,1.5fr)_auto] md:items-center"
              >
                <time
                  className="text-sm tabular-nums text-muted-foreground"
                  dateTime={log.timestamp}
                >
                  {new Date(log.timestamp).toLocaleString("vi-VN", {
                    timeZone: "Asia/Ho_Chi_Minh",
                  })}
                </time>
                <div className="min-w-0">
                  <p className="truncate font-medium">{log.roomName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {log.building} · Tầng {log.floor}
                  </p>
                </div>
                <PersonLabel person={log.user} id={log.userId} />
                <p className="min-w-0 text-sm text-muted-foreground">
                  {getAccessLogReason(log)}
                </p>
                <Badge
                  className="w-fit"
                  variant={granted ? "secondary" : "destructive"}
                >
                  {granted ? "Cho phép" : "Từ chối"}
                </Badge>
              </article>
            );
          })}
        </div>
        {!data.length && (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            {filtered
              ? "Không tìm thấy lượt ra vào khớp với bộ lọc."
              : "Chưa có lượt ra vào."}
          </p>
        )}
      </div>
      <Pagination page={page} pages={meta.totalPages} onChange={setPage} />
    </div>
  );
}
