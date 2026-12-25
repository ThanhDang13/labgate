"use client";

import { useState } from "react";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Ban, CheckCircle2, FileClock, Maximize2 } from "lucide-react";
import type { InferResponse } from "@yasa/dsl-http";
import type {
  listDeviceAuditLogsContract,
  listDeviceUnlockRequestsContract
} from "@labgate/contracts-http/access-control";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@yasa/react-ui/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@yasa/react-ui/components/ui/alert-dialog";
import {
  PersonLabel,
  SearchField,
  StatusBadge,
  type StatusTone,
  TableEmptyState,
  TableErrorState,
  ToolbarSegmentedFilter,
  UuidChip
} from "@labgate/web/components/management/shared";
import { personLabel, shortReference } from "@labgate/web/lib/display-identity";
import { DataTable } from "@labgate/web/components/table/data-table";
import { DataTableColumnHeader } from "@labgate/web/components/table/column-header";
import { useDataTableState } from "@labgate/web/components/table/hooks/use-data-table-state";
import {
  approveDeviceUnlockRequestOptions,
  rejectDeviceUnlockRequestOptions,
  deviceAuditLogsOptions,
  deviceUnlockRequestsOptions,
  revokeDeviceOptions
} from "@labgate/web/lib/tanstack/options/equipment";

type DeviceUnlockRequest = InferResponse<typeof listDeviceUnlockRequestsContract>["data"][number];

type DeviceAuditLog = InferResponse<typeof listDeviceAuditLogsContract>["data"][number];

const UNLOCK_REQUEST_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED"
} as const;

const statusLabels: Record<string, string> = {
  [UNLOCK_REQUEST_STATUS.PENDING]: "Đang chờ duyệt",
  [UNLOCK_REQUEST_STATUS.APPROVED]: "Đã duyệt",
  [UNLOCK_REQUEST_STATUS.REJECTED]: "Đã từ chối"
};

const statusFilters = [
  { label: "Đang chờ duyệt", value: UNLOCK_REQUEST_STATUS.PENDING },
  { label: "Đã duyệt", value: UNLOCK_REQUEST_STATUS.APPROVED },
  { label: "Đã từ chối", value: UNLOCK_REQUEST_STATUS.REJECTED }
] as const;

const deviceIdSchema = z.uuid();

const AUDIT_EVENT_PRESENTATION: Record<string, { label: string; tone: StatusTone }> = {
  REGISTERED: { label: "Đăng ký thiết bị", tone: "success" },
  REVOKED: { label: "Thu hồi thiết bị", tone: "danger" },
  SELF_REVOKED: { label: "Tự thu hồi", tone: "warning" }
};

function AuditEventBadge({ event }: { event: string }) {
  const { label, tone } = AUDIT_EVENT_PRESENTATION[event] ?? { label: event, tone: "neutral" };
  return <StatusBadge label={label} tone={tone} />;
}

function AuditActorCell({ log }: { log: DeviceAuditLog }) {
  return (
    <div className="flex flex-col gap-1">
      <PersonLabel person={log.user} id={log.userId} />
      {log.performedBy === log.userId ? (
        <span className="text-muted-foreground text-xs">Tự thực hiện</span>
      ) : (
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-muted-foreground shrink-0 text-xs">Thực hiện bởi</span>
          <PersonLabel person={log.actor} id={log.performedBy} />
        </div>
      )}
    </div>
  );
}

const AUDIT_METADATA_LABELS: Record<string, string> = {
  challengeId: "Mã phiên xác thực",
  publicKeyFingerprint: "Dấu vân tay khóa công khai",
  deviceStatus: "Trạng thái thiết bị",
  revokedAt: "Thu hồi lúc",
  signedTimestamp: "Ký lúc",
  selfRevoked: "Tự thu hồi"
};

function AuditMetadataDialog({ metadata }: { metadata: DeviceAuditLog["metadata"] }) {
  const [open, setOpen] = useState(false);
  const entries = Object.entries((metadata ?? {}) as Record<string, unknown>).filter(
    ([, value]) => value !== undefined && value !== null
  );
  if (!entries.length) return <span className="text-muted-foreground">—</span>;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 gap-1.5 px-2 text-xs"
        onClick={() => setOpen(true)}
      >
        <Maximize2 className="size-3.5" />
        Xem chi tiết
      </Button>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Chi tiết sự kiện</DialogTitle>
        </DialogHeader>
        <dl className="flex flex-col gap-3">
          {entries.map(([key, value]) => (
            <div key={key} className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">{AUDIT_METADATA_LABELS[key] ?? key}</dt>
              <dd className="min-w-0 text-sm">
                {typeof value === "string" && deviceIdSchema.safeParse(value).success ? (
                  <UuidChip value={value} />
                ) : typeof value === "object" ? (
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">
                    {JSON.stringify(value, null, 2)}
                  </pre>
                ) : (
                  <span className="break-all">{typeof value === "boolean" ? (value ? "Có" : "Không") : String(value)}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}

const AUDIT_SORT_FIELDS = ["timestamp", "event", "createdAt"] as const;
type AuditSortField = (typeof AUDIT_SORT_FIELDS)[number];

function isAuditSortField(value: unknown): value is AuditSortField {
  return typeof value === "string" && (AUDIT_SORT_FIELDS as readonly string[]).includes(value);
}

function formatDateTime(value: string) {
  return format(new Date(value), "dd/MM/yyyy HH:mm");
}

function RequestStatusBadge({ status }: { status: string }) {
  const tone =
    status === UNLOCK_REQUEST_STATUS.PENDING
      ? "warning"
      : status === UNLOCK_REQUEST_STATUS.APPROVED
        ? "success"
        : "danger";
  return <StatusBadge label={statusLabels[status] ?? status} tone={tone} />;
}

function ReasonPreviewDialog({
  reason,
  userFullname
}: {
  reason: string;
  userFullname: string;
}) {
  return (
    <Dialog>
      <DialogTrigger
        className="hover:text-primary line-clamp-2 max-w-[320px] cursor-pointer text-left"
        aria-label={`Xem lý do của ${userFullname}`}
      >
        {reason}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Lý do yêu cầu mở khóa</DialogTitle>
          <DialogDescription>{userFullname}</DialogDescription>
        </DialogHeader>
        <p className="text-sm break-words whitespace-pre-line">{reason}</p>
      </DialogContent>
    </Dialog>
  );
}

export function DeviceUnlockRequests() {
  const table = useDataTableState();
  const [status, setStatus] = useState("");
  const requests = useQuery(
    deviceUnlockRequestsOptions({
      pageIndex: table.pagination.pageIndex,
      pageSize: table.pagination.pageSize,
      order: "desc",
      status: statusFilters.find(({ value }) => value === status)?.value || undefined
    })
  );

  const columns: ColumnDef<DeviceUnlockRequest>[] = [
    {
      accessorKey: "requestedAt",
      header: "Thời gian",
      cell: ({ row }) => (
        <span className="tabular-nums">{formatDateTime(row.original.requestedAt)}</span>
      )
    },
    {
      accessorKey: "userFullname",
      header: "Người yêu cầu",
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.userFullname}</p>
          <p className="text-muted-foreground truncate text-xs">{row.original.userEmail}</p>
        </div>
      )
    },
    {
      accessorKey: "reason",
      header: "Lý do",
      cell: ({ row }) =>
        row.original.reason ? (
          <div className="whitespace-normal">
            <ReasonPreviewDialog
              reason={row.original.reason}
              userFullname={row.original.userFullname}
            />
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) => <RequestStatusBadge status={row.original.status} />
    },
    {
      accessorKey: "resolvedAt",
      header: "Xử lý lúc",
      cell: ({ row }) =>
        row.original.resolvedAt ? (
          <span className="tabular-nums">{formatDateTime(row.original.resolvedAt)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
    },
    {
      id: "actions",
      cell: ({ row }) =>
        row.original.status === UNLOCK_REQUEST_STATUS.PENDING && (
          <div className="flex items-center justify-end gap-2">
            <UnlockRequestDialog request={row.original} />
            <UnlockRequestDialog request={row.original} reject />
          </div>
        )
    }
  ];

  if (requests.isError) {
    return (
      <TableErrorState
        title="Không tải được yêu cầu mở khóa"
        description="Vui lòng thử lại để tiếp tục xem xét các yêu cầu."
        onRetry={() => requests.refetch()}
      />
    );
  }

  return (
    <DataTable
      {...table}
      columns={columns}
      data={requests.data?.data ?? []}
      isLoading={requests.isPending}
      pageCount={requests.data?.meta.totalPages ?? 0}
      rowCount={requests.data?.meta.totalCount ?? 0}
      noun="yêu cầu"
      onRefresh={() => requests.refetch()}
      toolbarActions={
        <ToolbarSegmentedFilter
          label="Trạng thái"
          value={status}
          options={statusFilters}
          onValueChange={(value) => {
            setStatus(value);
            table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
          }}
        />
      }
    />
  );
}

function UnlockRequestDialog({
  request,
  reject = false
}: {
  request: DeviceUnlockRequest;
  reject?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const approveRequest = useMutation(approveDeviceUnlockRequestOptions());
  const rejectRequest = useMutation(rejectDeviceUnlockRequestOptions());
  const pending = approveRequest.isPending || rejectRequest.isPending;
  const label = reject ? "Từ chối" : "Duyệt";

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        {reject ? <Ban /> : <CheckCircle2 />}
        {label}
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label} yêu cầu mở khóa?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong>{request.userFullname}</strong> ({request.userEmail}) ·{" "}
            {reject
              ? "Giữ nguyên trạng thái khóa đăng ký thiết bị."
              : "Cho phép người dùng đăng ký thiết bị mới."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={() => {
              const params = { requestId: request.id };
              if (reject) rejectRequest.mutate(params);
              else approveRequest.mutate(params);
            }}
          >
            {pending ? "Đang xử lý…" : label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DeviceAuditLogs() {
  const table = useDataTableState();
  const [deviceIdFilter, setDeviceIdFilter] = useState("");
  const [userInput, setUserInput] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [sort] = table.sorting;
  const sortId = sort?.id;
  const sortBy: AuditSortField = isAuditSortField(sortId) ? sortId : "timestamp";
  const deviceId = deviceIdSchema.safeParse(deviceIdFilter.trim()).data;
  const invalidDeviceId = Boolean(deviceIdFilter.trim()) && !deviceId;

  const logs = useQuery(
    deviceAuditLogsOptions({
      pageIndex: table.pagination.pageIndex,
      pageSize: table.pagination.pageSize,
      sortBy,
      order: sort && !sort.desc ? "asc" : "desc",
      deviceId,
      userSearch: userSearch || undefined
    })
  );
  const unsupported = !!userSearch && logs.isSuccess && logs.data.appliedUserSearch !== userSearch;
  const result = invalidDeviceId || unsupported ? undefined : logs.data;
  const columns: ColumnDef<DeviceAuditLog>[] = [
    {
      accessorKey: "timestamp",
      meta: { title: "Thời điểm" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Thời điểm" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {formatDateTime(row.original.timestamp)}
        </span>
      )
    },
    {
      accessorKey: "event",
      meta: { title: "Sự kiện" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Sự kiện" />,
      cell: ({ row }) => <AuditEventBadge event={row.original.event} />
    },
    {
      accessorKey: "deviceId",
      header: "Thiết bị",
      cell: ({ row }) => <UuidChip value={row.original.deviceId} label={`Thiết bị ${shortReference(row.original.deviceId)}`} />
    },
    {
      accessorKey: "userId",
      header: "Người dùng",
      cell: ({ row }) => (
        <AuditActorCell log={row.original} />
      )
    },
    {
      accessorKey: "metadata",
      header: "Chi tiết",
      cell: ({ row }) => <AuditMetadataDialog metadata={row.original.metadata} />
    },
    {
      id: "actions",
      header: "Hành động",
      cell: ({ row }) => {
        const log = row.original;
        if (log.event === "REVOKED" || log.event === "SELF_REVOKED") return null;
        return <RevokeDeviceDialog log={log} />;
      }
    }
  ];

  if (logs.isError) {
    return (
      <TableErrorState
        title="Không tải được nhật ký thiết bị"
        description="Vui lòng thử lại để tiếp tục theo dõi hoạt động của thiết bị."
        onRetry={() => logs.refetch()}
      />
    );
  }

  return (
    <DataTable
      {...table}
      columns={columns}
      data={result?.data ?? []}
      isLoading={logs.isPending}
      pageCount={result?.meta.totalPages ?? 0}
      rowCount={result?.meta.totalCount ?? 0}
      emptyState={
        <TableEmptyState
          icon={FileClock}
          title={invalidDeviceId ? "Mã thiết bị chưa hợp lệ" : unsupported
            ? "Cần cập nhật API để lọc theo người dùng"
            : userSearch || deviceId ? "Không có nhật ký khớp với bộ lọc" : "Chưa có nhật ký thiết bị"}
          description={
            invalidDeviceId
              ? "Nhập đúng mã thiết bị dạng UUID để xem nhật ký tương ứng."
              : unsupported ? "Xóa bộ lọc người dùng để xem lại nhật ký."
                : userSearch || deviceId ? "Thử đổi họ tên, mã sinh viên hoặc mã thiết bị."
                  : "Hoạt động đăng ký, thu hồi và thay đổi của thiết bị sẽ hiển thị tại đây."
          }
        />
      }
      onRefresh={() => logs.refetch()}
      toolbarActions={
        <>
          <form
            className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setUserSearch(userInput.trim());
              table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
            }}
          >
            <SearchField
              aria-label="Lọc theo người dùng"
              placeholder="Họ tên hoặc mã sinh viên…"
              value={userInput}
              maxLength={120}
              onChange={(event) => setUserInput(event.target.value)}
            />
            <Button type="submit" variant="outline">Lọc</Button>
            {(userInput || userSearch) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setUserInput("");
                  setUserSearch("");
                  table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
                }}
              >
                Xóa lọc
              </Button>
            )}
          </form>
          <div className="w-full sm:w-72">
            <SearchField
              className="min-w-0"
              aria-invalid={invalidDeviceId}
              aria-label="Lọc theo mã thiết bị"
              placeholder="Mã thiết bị (UUID)…"
              value={deviceIdFilter}
              onChange={(event) => {
                setDeviceIdFilter(event.target.value);
                table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
              }}
            />
            {invalidDeviceId && (
              <p className="text-destructive mt-1.5 text-xs">Nhập mã thiết bị UUID hợp lệ.</p>
            )}
          </div>
        </>
      }
    />
  );
}

function RevokeDeviceDialog({ log }: { log: DeviceAuditLog }) {
  const { deviceId, userId, user } = log;
  const [open, setOpen] = useState(false);
  const revoke = useMutation(revokeDeviceOptions());

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-2"
        onClick={() => setOpen(true)}
      >
        <Ban className="h-3.5 w-3.5" />
        Thu hồi
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xác nhận thu hồi thiết bị</AlertDialogTitle>
          <AlertDialogDescription>
            Thiết bị {shortReference(deviceId)} của {personLabel(user, userId)} sẽ bị vô hiệu hóa và không thể
            tham gia giao dịch nữa. Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            disabled={revoke.isPending}
            onClick={() => {
              revoke.mutate({ deviceId }, { onSuccess: () => setOpen(false) });
            }}
          >
            {revoke.isPending ? "Đang thu hồi…" : "Thu hồi thiết bị"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
