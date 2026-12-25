"use client";

import { shortReference } from "@labgate/web/lib/display-identity";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal, Nfc, Pencil, Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import type { InferResponse } from "@yasa/dsl-http";
import type { listReadersContract } from "@labgate/contracts-http/access-control";
import { Button } from "@yasa/react-ui/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@yasa/react-ui/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@yasa/react-ui/components/ui/dropdown-menu";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { DataTable } from "@labgate/web/components/table/data-table";
import { useDataTableState } from "@labgate/web/components/table/hooks/use-data-table-state";
import {
  SearchField,
  UuidChip,
  StatusBadge,
  TableEmptyState,
  TableErrorState,
  ToolbarFilterSelect
} from "@labgate/web/components/management/shared";
import {
  createReaderOptions,
  equipmentRoomOptions,
  readersOptions,
  revokeReaderOptions,
  updateReaderOptions
} from "@labgate/web/lib/tanstack/options/equipment";

type Reader = InferResponse<typeof listReadersContract>[number];

const READER_STATUS = {
  ACTIVE: "ACTIVE",
  REVOKED: "REVOKED"
} as const;

const statusLabels: Record<string, string> = {
  [READER_STATUS.ACTIVE]: "Đang hoạt động",
  [READER_STATUS.REVOKED]: "Đã thu hồi"
};

const statusFilterOptions = Object.values(READER_STATUS).map((value) => ({
  value,
  label: statusLabels[value]!
}));

const createReaderFormSchema = z.object({
  publicKey: z
    .string({ message: "Nhập khóa công khai của đầu đọc" })
    .trim()
    .min(1, "Nhập khóa công khai của đầu đọc"),
  roomId: z.string({ message: "Chọn phòng lắp đặt" }).min(1, "Chọn phòng lắp đặt"),
  description: z.string().optional()
});

const updateReaderFormSchema = z.object({
  roomId: z.string({ message: "Chọn phòng lắp đặt" }).min(1, "Chọn phòng lắp đặt"),
  description: z.string().optional()
});

export function Readers() {
  const table = useDataTableState();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const readers = useQuery(readersOptions());
  const rooms = useQuery(equipmentRoomOptions());

  const roomOf = (reader: Reader) =>
    reader.room ?? rooms.data?.data.find((item) => item.id === reader.roomId);
  const keyword = search.trim().toLocaleLowerCase("vi");
  const filtered = (readers.data ?? []).filter(
    (reader) =>
      (!status || reader.status === status) &&
      (!keyword ||
        [reader.description, reader.publicKey, roomOf(reader)?.name, roomOf(reader)?.building].some(
          (value) => value?.toLocaleLowerCase("vi").includes(keyword)
        ))
  );
  const resetPage = () => table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
  const start = table.pagination.pageIndex * table.pagination.pageSize;
  const paged = filtered.slice(start, start + table.pagination.pageSize);
  const pageCount = Math.ceil(filtered.length / table.pagination.pageSize);

  const columns: ColumnDef<Reader>[] = [
    {
      accessorKey: "publicKey",
      header: "Đầu đọc",
      cell: ({ row }) => {
        const reader = row.original;
        const label = reader.description?.trim() || `Đầu đọc ${shortReference(reader.id)}`;
        return (
          <div className="min-w-0">
            <p className="truncate font-bold" title={label}>{label}</p>
            <UuidChip value={reader.publicKey} label="Khóa công khai" />
          </div>
        );
      }
    },
    {
      accessorKey: "roomId",
      header: "Phòng thực hành",
      cell: ({ row }) => {
        const room = roomOf(row.original);
        if (!room) {
          return <UuidChip value={row.original.roomId} label={`Phòng ${shortReference(row.original.roomId)}`} />;
        }
        return (
          <div className="min-w-0">
            <p className="truncate font-medium">{room.name}</p>
            <p className="text-muted-foreground truncate text-xs">
              {room.building} · Tầng {room.floor}
            </p>
          </div>
        );
      }
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) => (
        <StatusBadge
          tone={
            row.original.status === READER_STATUS.ACTIVE
              ? "success"
              : row.original.status === READER_STATUS.REVOKED
                ? "danger"
                : "neutral"
          }
          label={statusLabels[row.original.status] ?? row.original.status}
        />
      )
    },
    {
      accessorKey: "createdAt",
      header: "Đăng ký lúc",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {format(new Date(row.original.createdAt), "dd/MM/yyyy HH:mm")}
        </span>
      )
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="text-right">
          <ReaderActions reader={row.original} />
        </div>
      )
    }
  ];

  if (readers.isError) {
    return (
      <TableErrorState
        title="Không tải được danh sách đầu đọc"
        description="Đã xảy ra lỗi khi tải danh sách đầu đọc. Vui lòng thử lại."
        onRetry={() => readers.refetch()}
      />
    );
  }

  const isFiltered = status !== "" || keyword !== "";
  const emptyState =
    !readers.isPending && filtered.length === 0 ? (
      <TableEmptyState
        icon={isFiltered ? Nfc : Plus}
        title={isFiltered ? "Không có đầu đọc nào khớp bộ lọc" : "Chưa có đầu đọc nào"}
        description={
          isFiltered
            ? "Thử đổi từ khóa hoặc chọn lại trạng thái “Tất cả”."
            : "Thêm đầu đọc NFC đầu tiên để quản lý cửa phòng lab."
        }
      />
    ) : undefined;

  return (
    <DataTable
      {...table}
      columns={columns}
      data={paged}
      isLoading={readers.isPending}
      pageCount={pageCount}
      rowCount={filtered.length}
      emptyState={emptyState}
      noun="đầu đọc"
      onRefresh={() => readers.refetch()}
      toolbarActions={
        <>
          <SearchField
            aria-label="Tìm đầu đọc"
            placeholder="Tìm theo mô tả, khóa hoặc phòng thực hành…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              resetPage();
            }}
          />
          <ToolbarFilterSelect
            label="Trạng thái"
            value={status}
            options={statusFilterOptions}
            onValueChange={(next) => {
              setStatus(next);
              resetPage();
            }}
          />
        </>
      }
    />
  );
}

export function CreateReaderDialog() {
  const [open, setOpen] = useState(false);
  const rooms = useQuery(equipmentRoomOptions());
  const create = useMutation(createReaderOptions());

  const form = useAppForm({
    defaultValues: {
      publicKey: "",
      roomId: "",
      description: ""
    } satisfies z.input<typeof createReaderFormSchema> as z.input<typeof createReaderFormSchema>,
    validators: {
      onSubmit: createReaderFormSchema
    },
    onSubmit: async ({ value }) => {
      await create.mutateAsync({
        publicKey: value.publicKey,
        roomId: value.roomId,
        description: value.description?.trim() ? value.description.trim() : null
      });
      setOpen(false);
      form.reset();
    }
  });

  const roomOptions = (rooms.data?.data ?? []).map((room) => ({
    label: `${room.name} — ${room.building}, Tầng ${room.floor}`,
    value: room.id,
    disabled: room.status !== "ACTIVE"
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="lg-accent">
          <Plus className="size-4" />
          Thêm đầu đọc
        </Button>
      </DialogTrigger>
      <DialogContent className="grid-cols-[minmax(0,1fr)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Thêm đầu đọc mới</DialogTitle>
          <DialogDescription>
            Đăng ký thiết bị đầu đọc NFC với khóa công khai và phòng lắp đặt.
          </DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField
              name="publicKey"
              validators={{
                onChange: ({ value }) =>
                  value.trim() ? undefined : "Nhập khóa công khai của đầu đọc"
              }}
            >
              {(field) => (
                <field.Textarea
                  label="Khóa công khai"
                  placeholder="Dán khóa công khai của thiết bị…"
                  className="field-sizing-fixed min-w-0 resize-y wrap-anywhere"
                  rows={4}
                />
              )}
            </form.AppField>
            <form.AppField name="roomId">
              {(field) => (
                <field.Select
                  label="Phòng lắp đặt"
                  placeholder={rooms.isPending ? "Đang tải phòng…" : "Chọn phòng"}
                  options={roomOptions}
                />
              )}
            </form.AppField>
            <form.AppField name="description">
              {(field) => (
                <field.Input
                  label="Mô tả (tùy chọn)"
                  placeholder="VD: Đầu đọc cổng chính tòa nhà A"
                />
              )}
            </form.AppField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <form.Submit isPending={create.isPending}>Thêm đầu đọc</form.Submit>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}

function EditReaderDialog({ reader }: { reader: Reader }) {
  const [open, setOpen] = useState(false);
  const rooms = useQuery(equipmentRoomOptions());
  const update = useMutation(updateReaderOptions());

  const form = useAppForm({
    defaultValues: {
      roomId: reader.roomId,
      description: reader.description ?? ""
    } satisfies z.input<typeof updateReaderFormSchema> as z.input<typeof updateReaderFormSchema>,
    validators: {
      onSubmit: updateReaderFormSchema
    },
    onSubmit: async ({ value }) => {
      await update.mutateAsync({
        params: { readerId: reader.id },
        body: {
          roomId: value.roomId,
          description: value.description?.trim() ? value.description.trim() : null
        }
      });
      setOpen(false);
    }
  });

  const roomOptions = (rooms.data?.data ?? []).map((room) => ({
    label: `${room.name} — ${room.building}, Tầng ${room.floor}`,
    value: room.id,
    disabled: room.status !== "ACTIVE"
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(event) => event.preventDefault()}
          disabled={reader.status === READER_STATUS.REVOKED}
        >
          <Pencil />
          Chỉnh sửa
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa đầu đọc</DialogTitle>
          <DialogDescription>Cập nhật phòng lắp đặt hoặc mô tả của đầu đọc.</DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField name="roomId">
              {(field) => (
                <field.Select
                  label="Phòng lắp đặt"
                  placeholder={rooms.isPending ? "Đang tải phòng…" : "Chọn phòng"}
                  options={roomOptions}
                />
              )}
            </form.AppField>
            <form.AppField name="description">
              {(field) => (
                <field.Input
                  label="Mô tả (tùy chọn)"
                  placeholder="VD: Đầu đọc cổng chính tòa nhà A"
                />
              )}
            </form.AppField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <form.Submit isPending={update.isPending}>Cập nhật</form.Submit>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}

function RevokeReaderDialog({ reader }: { reader: Reader }) {
  const [open, setOpen] = useState(false);
  const revoke = useMutation(revokeReaderOptions());

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <DropdownMenuItem
        variant="destructive"
        onSelect={(event) => event.preventDefault()}
        onClick={() => setOpen(true)}
        disabled={reader.status === READER_STATUS.REVOKED}
      >
        <Trash2 />
        Thu hồi
      </DropdownMenuItem>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xác nhận thu hồi đầu đọc</AlertDialogTitle>
          <AlertDialogDescription>
            Đầu đọc sẽ không thể xác thực giao dịch nữa. Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={revoke.isPending}
            onClick={() => {
              revoke.mutate({ readerId: reader.id }, { onSuccess: () => setOpen(false) });
            }}
          >
            {revoke.isPending ? "Đang thu hồi…" : "Thu hồi"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ReaderActions({ reader }: { reader: Reader }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="size-8">
          <span className="sr-only">Mở menu</span>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Hành động</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <EditReaderDialog reader={reader} />
        <RevokeReaderDialog reader={reader} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
