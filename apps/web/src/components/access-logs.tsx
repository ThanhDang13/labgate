import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Pagination } from "@labgate/web/components/pagination";
import { accessLogsOptions } from "@labgate/web/lib/tanstack/options/rooms";

export function AccessLogs({ userId, roomId }: { userId: string; roomId?: string }) {
  const [page, setPage] = useState(0);
  const logs = useQuery(accessLogsOptions(userId, roomId, page));
  if (logs.isPending)
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground" aria-busy="true">
        Đang tải nhật ký ra vào…
      </div>
    );
  if (logs.isError)
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <p role="alert" className="text-sm text-muted-foreground">
          Không thể tải nhật ký ra vào.
        </p>
        <Button variant="outline" onClick={() => logs.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  const { data, meta } = logs.data;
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
                <time className="text-sm tabular-nums text-muted-foreground" dateTime={log.timestamp}>
                  {new Date(log.timestamp).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                </time>
                <div className="min-w-0">
                  <p className="truncate font-medium">{log.roomName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {log.building} · Tầng {log.floor}
                  </p>
                </div>
                <code className="w-fit max-w-full truncate rounded bg-muted px-1.5 py-1 text-xs text-foreground">
                  {log.userId}
                </code>
                <p className="min-w-0 text-sm text-muted-foreground">
                  {log.reason ?? "Không có ghi chú bổ sung"}
                </p>
                <Badge className="w-fit" variant={granted ? "secondary" : "destructive"}>
                  {granted ? "Cho phép" : "Từ chối"}
                </Badge>
              </article>
            );
          })}
        </div>
        {!data.length && <p className="px-5 py-10 text-center text-sm text-muted-foreground">Chưa có lượt ra vào.</p>}
      </div>
      <Pagination page={page} pages={meta.totalPages} onChange={setPage} />
    </div>
  );
}
