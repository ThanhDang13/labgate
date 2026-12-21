import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { Button } from "@yasa/react-ui/components/ui/button";
import { PersonLabel } from "@labgate/web/components/management/shared";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import {
  assignManagerOptions,
  revokeManagerOptions,
  roomManagersOptions,
  usersOptions
} from "@labgate/web/lib/tanstack/options/rooms";

export function RoomManagers({ roomId }: { roomId: string }) {
  const [pageIndex, setPageIndex] = useState(0);
  const managers = useQuery(roomManagersOptions(roomId));
  const instructors = useQuery(
    usersOptions({
      role: "INSTRUCTOR",
      sortBy: "fullname",
      order: "asc",
      pageIndex,
      pageSize: 50
    })
  );
  const assign = useMutation(assignManagerOptions(roomId));
  const revoke = useMutation(revokeManagerOptions(roomId));
  const [managerToRevoke, setManagerToRevoke] = useState<string | null>(null);
  const form = useAppForm({
    defaultValues: { instructorId: "" },
    onSubmit: ({ value }) => {
      if (!value.instructorId || assign.isPending) return;
      assign.mutate(value.instructorId, { onSuccess: () => form.reset() });
    }
  });

  if (managers.isPending) return <p>Đang tải phân công…</p>;
  if (managers.isError) {
    return (
      <Button variant="outline" onClick={() => managers.refetch()}>
        Không tải được phân công. Thử lại
      </Button>
    );
  }

  const candidates = instructors.data?.data ?? [];
  const pages = instructors.data?.meta.totalPages ?? 0;
  const options = candidates.map((user) => ({
    label: `${user.fullname} · ${user.email}`,
    value: user.id,
    disabled: !user.isActive || managers.data.some((manager) => manager.instructorId === user.id)
  }));

  return (
    <section className="space-y-4 rounded-xl border p-5">
      <h2 className="font-semibold">Giảng viên quản lý</h2>
      {managers.data.map(({ id, instructorId, instructor }) => (
        <div key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <PersonLabel person={instructor ?? candidates.find((user) => user.id === instructorId)} id={instructorId} />
          <Button
            variant="outline"
            size="sm"
            disabled={revoke.isPending}
            onClick={() => setManagerToRevoke(id)}
          >
            Gỡ phân công
          </Button>
        </div>
      ))}
      {!managers.data.length && (
        <p className="text-muted-foreground text-sm">Chưa phân công giảng viên.</p>
      )}
      {instructors.isError ? (
        <Button variant="outline" onClick={() => instructors.refetch()}>
          Không tải được giảng viên. Thử lại
        </Button>
      ) : (
        <form.AppForm>
          <form.Form className="flex flex-wrap items-end gap-3">
            <form.AppField
              name="instructorId"
              validators={{ onChange: ({ value }) => (value ? undefined : "Chọn giảng viên") }}
            >
              {(field) => (
                <field.Select label="Giảng viên" placeholder="Chọn giảng viên" options={options} />
              )}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.instructorId}>
              {(id) => (
                <Button type="submit" disabled={!id || assign.isPending}>
                  Phân công
                </Button>
              )}
            </form.Subscribe>
          </form.Form>
        </form.AppForm>
      )}
      <AlertDialog open={Boolean(managerToRevoke)} onOpenChange={(open) => !open && setManagerToRevoke(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gỡ phân công giảng viên?</AlertDialogTitle>
            <AlertDialogDescription>
              Giảng viên này sẽ không còn quyền quản lý phòng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revoke.isPending}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={!managerToRevoke || revoke.isPending}
              onClick={() => {
                if (managerToRevoke) revoke.mutate(managerToRevoke, { onSuccess: () => setManagerToRevoke(null) });
              }}
            >
              Gỡ phân công
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {pages > 1 && (
        <div className="flex items-center gap-2 text-sm">
          <Button
            variant="ghost"
            disabled={!pageIndex}
            onClick={() => {
              form.reset();
              setPageIndex(pageIndex - 1);
            }}
          >
            Trước
          </Button>
          {pageIndex + 1} / {pages}
          <Button
            variant="ghost"
            disabled={pageIndex + 1 >= pages}
            onClick={() => {
              form.reset();
              setPageIndex(pageIndex + 1);
            }}
          >
            Sau
          </Button>
        </div>
      )}
    </section>
  );
}
