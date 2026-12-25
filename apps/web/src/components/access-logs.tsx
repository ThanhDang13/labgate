import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@yasa/react-ui/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@yasa/react-ui/components/ui/table";
import type { accessLogsFn } from "@labgate/web/lib/api/rooms";
import { PersonLabel, SearchField, StatusBadge } from "@labgate/web/components/management/shared";
import { Pagination } from "@labgate/web/components/pagination";
import { accessLogsOptions } from "@labgate/web/lib/tanstack/options/rooms";
import { getAccessLogReason } from "@labgate/web/lib/access-log-reason";

export function AccessLogs({
  userId,
  roomId,
  refetchInterval,
  title = "Nhật ký gần đây",
}: {
  userId: string;
  roomId?: string;
  refetchInterval?: number | false;
  title?: string;
}) {
  const [page, setPage] = useState(0);
  const [input, setInput] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const logs = useQuery({
    ...accessLogsOptions(userId, roomId, page, userSearch || undefined),
    refetchInterval,
  });
  const unsupported = !!userSearch && logs.isSuccess && logs.data.appliedUserSearch !== userSearch;

  return (
    <section className="lg-box lg-section">
      <div className="lg-section-head">
        <h2>{title}</h2>
        <form
          className="flex w-full flex-wrap items-center justify-end gap-2 md:w-auto md:flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            setUserSearch(input.trim());
            setPage(0);
          }}
        >
          <SearchField
            aria-label="Lọc theo người dùng"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={120}
            placeholder="Tìm theo họ tên hoặc mã sinh viên…"
          />
          {(input || userSearch) && (
            <>
              <Button type="submit" variant="outline">
                Lọc
              </Button>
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
            </>
          )}
        </form>
      </div>
      <div aria-live="polite">
        {userSearch && logs.isSuccess && !unsupported && (
          <p className="mb-3 text-sm text-muted-foreground">
            {logs.data.meta.totalCount} lượt ra vào khớp với “{userSearch}”
          </p>
        )}
      </div>
      {logs.isPending ? (
        <div className="p-8 text-center text-sm text-muted-foreground" aria-busy="true">
          Đang tải nhật ký ra vào…
        </div>
      ) : logs.isError ? (
        <div className="flex flex-col items-center gap-3 p-8 text-center">
          <p role="alert" className="text-sm text-muted-foreground">
            Không thể tải nhật ký ra vào.
          </p>
          <Button variant="outline" onClick={() => logs.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : unsupported ? (
        <p role="status" className="p-4 text-sm text-muted-foreground">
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
    </section>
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
    <>
      <div className="lg-grid">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Thời gian</TableHead>
              <TableHead>Phòng thực hành</TableHead>
              <TableHead>Người dùng</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead className="text-center">Kết quả</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((log) => {
              const granted = log.decision === "GRANTED";
              return (
                <TableRow key={log.id}>
                  <TableCell className="tabular-nums">
                    <time dateTime={log.timestamp}>
                      {new Date(log.timestamp).toLocaleString("vi-VN", {
                        timeZone: "Asia/Ho_Chi_Minh",
                      })}
                    </time>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">{log.roomName}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {log.building} · Tầng {log.floor}
                    </span>
                  </TableCell>
                  <TableCell>
                    <PersonLabel person={log.user} id={log.userId} />
                  </TableCell>
                  <TableCell className="whitespace-normal">{getAccessLogReason(log)}</TableCell>
                  <TableCell className="text-center">
                    <StatusBadge
                      tone={granted ? "success" : "danger"}
                      label={granted ? "Cho phép" : "Từ chối"}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
            {!data.length && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  {filtered
                    ? "Không tìm thấy lượt ra vào khớp với bộ lọc."
                    : "Chưa có lượt ra vào."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="lg-foot">
        <span>
          {data.length} / {meta.totalCount} bản ghi
        </span>
        <Pagination page={page} pages={meta.totalPages} onChange={setPage} />
      </div>
    </>
  );
}
