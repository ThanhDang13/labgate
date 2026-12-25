import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import {
  createRoomContract,
  type listManagedRoomsContract
} from "@labgate/contracts-http/access-control";
import type { InferResponse } from "@yasa/dsl-http";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@yasa/react-ui/components/ui/card";
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { changeRoomStatusOptions, saveRoomOptions } from "@labgate/web/lib/tanstack/options/rooms";

type Room = InferResponse<typeof listManagedRoomsContract>["data"][number];

export const statusLabels = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Ngừng hoạt động",
  MAINTENANCE: "Bảo trì"
} satisfies Record<Room["status"], string>;

export const statusTones = {
  ACTIVE: "success",
  INACTIVE: "danger",
  MAINTENANCE: "warning"
} as const satisfies Record<Room["status"], string>;

const fields = createRoomContract.getBody().shape;
const formSchema = z
  .object({
    name: z.string().trim().pipe(fields.name),
    building: z.string().trim().pipe(fields.building),
    floor: z
      .string()
      .trim()
      .regex(/^-?\d+$/, "Nhập số tầng hợp lệ"),
    operatingHoursStart: z.union([z.literal(""), fields.operatingHoursStart.unwrap()]),
    operatingHoursEnd: z.union([z.literal(""), fields.operatingHoursEnd.unwrap()]),
    requiresExplicitAccess: fields.requiresExplicitAccess
  })
  .refine(
    ({ operatingHoursStart: start, operatingHoursEnd: end }) =>
      (!start && !end) || (Boolean(start) && start < end),
    {
      message: "Nhập đủ hai giờ, giờ đóng cửa phải sau giờ mở cửa.",
      path: ["operatingHoursEnd"]
    }
  );

export function RoomEditor({ room, onClose }: { room?: Room; onClose: () => void }) {
  const save = useMutation(saveRoomOptions(room?.id));
  const form = useAppForm({
    defaultValues: {
      name: room?.name ?? "",
      building: room?.building ?? "",
      floor: String(room?.floor ?? 1),
      operatingHoursStart: room?.operatingHoursStart ?? "",
      operatingHoursEnd: room?.operatingHoursEnd ?? "",
      requiresExplicitAccess: room?.requiresExplicitAccess ?? true
    },
    validators: { onSubmit: formSchema },
    onSubmit: ({ value }) => {
      const input = formSchema.parse(value);
      save.mutate(
        {
          ...input,
          floor: Number(input.floor),
          operatingHoursStart: input.operatingHoursStart || null,
          operatingHoursEnd: input.operatingHoursEnd || null
        },
        { onSuccess: onClose }
      );
    }
  });

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{room ? "Thông tin phòng" : "Thêm phòng thực hành"}</CardTitle>
        <CardDescription>
          {room
            ? "Cập nhật thông tin vận hành và chính sách truy cập của phòng."
            : "Thiết lập không gian thực hành và chính sách truy cập ban đầu."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form.AppForm>
          <form.Form className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <form.AppField name="name">
                {(field) => <field.Input label="Tên phòng" autoFocus />}
              </form.AppField>
            </div>
            <form.AppField name="building">
              {(field) => <field.Input label="Tòa nhà" />}
            </form.AppField>
            <form.AppField name="floor">{(field) => <field.Input label="Tầng" />}</form.AppField>
            <form.AppField name="operatingHoursStart">
              {(field) => <field.Input label="Giờ mở cửa" placeholder="08:00" />}
            </form.AppField>
            <form.AppField name="operatingHoursEnd">
              {(field) => <field.Input label="Giờ đóng cửa" placeholder="17:00" />}
            </form.AppField>
            <form.AppField name="requiresExplicitAccess">
              {(field) => <field.Switch label="Yêu cầu cấp quyền vào phòng" />}
            </form.AppField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
                Hủy
              </Button>
              <form.Submit isPending={save.isPending}>Lưu phòng</form.Submit>
            </div>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}

export function RoomStatus({ room }: { room: Room }) {
  const change = useMutation(changeRoomStatusOptions(room.id));
  const [nextStatus, setNextStatus] = useState<Room["status"] | null>(null);
  const statuses = ["ACTIVE", "MAINTENANCE", "INACTIVE"] as const;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {statuses.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={room.status === status ? "default" : "outline"}
            aria-pressed={room.status === status}
            disabled={change.isPending || room.status === status}
            onClick={() => setNextStatus(status)}
          >
            {statusLabels[status]}
          </Button>
        ))}
      </div>
      <AlertDialog open={Boolean(nextStatus)} onOpenChange={(open) => !open && setNextStatus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận thay đổi trạng thái</AlertDialogTitle>
            <AlertDialogDescription>
              {nextStatus && `Chuyển ${room.name} sang trạng thái “${statusLabels[nextStatus]}”?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={change.isPending}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={!nextStatus || change.isPending}
              onClick={() => {
                if (nextStatus) change.mutate({ status: nextStatus }, { onSuccess: () => setNextStatus(null) });
              }}
            >
              Xác nhận
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
