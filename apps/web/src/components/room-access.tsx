import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import type { listRoomAccessContract } from "@labgate/contracts-http/access-control";
import type { InferResponse } from "@yasa/dsl-http";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { DataTable } from "@labgate/web/components/table/data-table";
import { useDataTableState } from "@labgate/web/components/table/hooks/use-data-table-state";
import { PersonLabel } from "@labgate/web/components/management/shared";
import { matchesDisplaySearch, personLabel } from "@labgate/web/lib/display-identity";
import { GrantAccessForm } from "@labgate/web/components/grant-access-form";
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
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@yasa/react-ui/components/ui/card";
import { revokeAccessOptions, roomAccessOptions } from "@labgate/web/lib/tanstack/options/rooms";

type RoomAccessItem = InferResponse<typeof listRoomAccessContract>[number];

export function RoomAccess({ roomId, roomName }: { roomId: string; roomName: string }) {
  const table = useDataTableState();
  const accesses = useQuery(roomAccessOptions(roomId));
  const revoke = useMutation(revokeAccessOptions(roomId));
  const [accessToRevoke, setAccessToRevoke] = useState<RoomAccessItem | null>(null);
  if (accesses.isPending) return <p>Đang tải quyền truy cập…</p>;
  if (accesses.isError) {
    return (
      <Button variant="outline" onClick={() => accesses.refetch()}>
        Không tải được quyền truy cập. Thử lại
      </Button>
    );
  }

  const filter = table.columnFilters.find(({ id }) => id === "userId")?.value;
  const search = typeof filter === "string" ? filter : "";
  const filtered = accesses.data.filter(({ userId, grantedBy, grantee, grantor }) =>
    matchesDisplaySearch(search, grantee?.fullname, grantee?.studentId, grantor?.fullname, grantor?.studentId, userId, grantedBy)
  );
  const { pageSize } = table.pagination;
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageIndex = Math.max(0, Math.min(table.pagination.pageIndex, pageCount - 1));
  const start = pageIndex * pageSize;
  const columns: ColumnDef<RoomAccessItem>[] = [
    {
      accessorKey: "userId",
      header: "Người dùng",
      cell: ({ row }) => <PersonLabel person={row.original.grantee} id={row.original.userId} />
    },
    {
      accessorKey: "grantedBy",
      header: "Cấp bởi",
      cell: ({ row }) => <PersonLabel person={row.original.grantor} id={row.original.grantedBy} />
    },
    {
      accessorKey: "createdAt",
      header: "Cấp lúc",
      cell: ({ row }) => format(new Date(row.original.createdAt), "dd/MM/yyyy HH:mm")
    },
    {
      accessorKey: "expiresAt",
      header: "Hết hạn",
      cell: ({ row }) => {
        const { expiresAt } = row.original;
        if (!expiresAt) return "Không hết hạn";
        const date = new Date(expiresAt);
        return (
          <Badge variant={date.getTime() <= Date.now() ? "destructive" : "secondary"}>
            {format(date, "dd/MM/yyyy HH:mm")}
          </Badge>
        );
      }
    },
    {
      id: "actions",
      header: "Hành động",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive"
          disabled={revoke.isPending}
          onClick={() => setAccessToRevoke(row.original)}
        >
          <Trash2 />
          Thu hồi
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cấp quyền vào {roomName}</CardTitle>
        </CardHeader>
        <CardContent>
          <GrantAccessForm roomId={roomId} grants={accesses.data} />
        </CardContent>
      </Card>
      <DataTable
        {...table}
        columns={columns}
        data={filtered.slice(start, start + pageSize)}
        pagination={{ pageIndex, pageSize }}
        pageCount={pageCount}
        rowCount={filtered.length}
        searchableColumns={[{ id: "userId", title: "Tên, mã sinh viên hoặc người cấp" }]}
      />
      <AlertDialog
        open={Boolean(accessToRevoke)}
        onOpenChange={(open) => !open && setAccessToRevoke(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Thu hồi quyền vào phòng?</AlertDialogTitle>
            <AlertDialogDescription>
              {accessToRevoke && `Thu hồi quyền vào ${roomName} của ${personLabel(accessToRevoke.grantee, accessToRevoke.userId)}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revoke.isPending}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={!accessToRevoke || revoke.isPending}
              onClick={() => {
                if (accessToRevoke) revoke.mutate(accessToRevoke.id, { onSuccess: () => setAccessToRevoke(null) });
              }}
            >
              Thu hồi quyền
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
