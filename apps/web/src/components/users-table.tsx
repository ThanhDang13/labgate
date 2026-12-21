import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import type { listUsersContract } from "@labgate/contracts-http/identity";
import type { InferResponse } from "@yasa/dsl-http";
import { z } from "zod";
import { toast } from "sonner";
import {
  BookUser,
  Copy,
  GraduationCap,
  KeyRound,
  Lock,
  LockOpen,
  MoreHorizontal,
  Pencil,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@yasa/react-ui/components/ui/avatar";
import { Badge } from "@yasa/react-ui/components/ui/badge";
import { Button } from "@yasa/react-ui/components/ui/button";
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
import { useAppForm } from "@labgate/web/components/form/hooks/use-app-form";
import { DataTable } from "@labgate/web/components/table/data-table";
import { DataTableColumnHeader } from "@labgate/web/components/table/column-header";
import { useDataTableState } from "@labgate/web/components/table/hooks/use-data-table-state";
import {
  MonoValue,
  StatusBadge,
  TableEmptyState,
  TableErrorState,
  ToolbarFilterSelect
} from "@labgate/web/components/management/shared";
import { usersOptions, userMutations } from "@labgate/web/lib/tanstack/options/identity";

type User = InferResponse<typeof listUsersContract>["data"][number];

const roles = [
  { label: "Sinh viên", value: "STUDENT" },
  { label: "Giảng viên", value: "INSTRUCTOR" },
  { label: "Quản trị viên", value: "SUPER_ADMIN" }
] as const;

const ROLE_VALUES = ["STUDENT", "INSTRUCTOR", "SUPER_ADMIN"] as const;

const roleOptions = roles.map(({ value, label }) => ({ value, label }));

const roleIcons: Record<(typeof ROLE_VALUES)[number], LucideIcon> = {
  STUDENT: GraduationCap,
  INSTRUCTOR: BookUser,
  SUPER_ADMIN: ShieldCheck
};

const createUserFormSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  fullname: z.string().min(1, "Họ tên không được để trống"),
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
  role: z.enum(ROLE_VALUES),
  studentId: z.string(),
  isActive: z.boolean(),
  canRegisterDevice: z.boolean()
});

type CreateUserFormValues = z.infer<typeof createUserFormSchema>;

const editUserFormSchema = z.object({
  fullname: z.string().min(1, "Họ tên không được để trống"),
  role: z.enum(ROLE_VALUES),
  isActive: z.boolean(),
  canRegisterDevice: z.boolean()
});

type EditUserFormValues = z.infer<typeof editUserFormSchema>;

const resetPasswordFormSchema = z
  .object({
    newPassword: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự"),
    confirmPassword: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự")
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu nhập lại không khớp"
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

function getInitials(fullname: string) {
  return fullname
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

const columns: ColumnDef<User>[] = [
  {
    accessorKey: "fullname",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Họ tên" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-3 py-1">
        <Avatar>
          <AvatarFallback>{getInitials(row.original.fullname)}</AvatarFallback>
        </Avatar>
        <div className="max-w-[240px] min-w-0">
          <p className="truncate font-medium">{row.original.fullname}</p>
          <p className="text-muted-foreground truncate text-xs" title={row.original.email}>
            {row.original.email}
          </p>
        </div>
      </div>
    )
  },
  {
    accessorKey: "studentId",
    header: "Mã sinh viên",
    cell: ({ row }) =>
      row.original.studentId ? (
        <MonoValue value={row.original.studentId} className="max-w-[140px]" />
      ) : (
        <span className="text-muted-foreground">—</span>
      )
  },
  {
    accessorKey: "role",
    header: "Vai trò",
    cell: ({ row }) => {
      const role = roles.find(({ value }) => value === row.original.role);
      const Icon = role ? roleIcons[role.value] : undefined;

      return (
        <Badge variant="outline" className="gap-1.5 font-normal">
          {Icon ? <Icon className="text-muted-foreground size-3.5" /> : null}
          {role?.label ?? row.original.role}
        </Badge>
      );
    }
  },
  {
    accessorKey: "canRegisterDevice",
    header: "Đăng ký thiết bị",
    cell: ({ row }) => (
      <span
        className={
          row.original.canRegisterDevice
            ? "inline-flex items-center gap-1.5"
            : "text-muted-foreground inline-flex items-center gap-1.5"
        }
      >
        {row.original.canRegisterDevice ? (
          <LockOpen className="size-3.5" />
        ) : (
          <Lock className="size-3.5" />
        )}
        {row.original.canRegisterDevice ? "Đang mở" : "Đã khóa"}
      </span>
    )
  },
  {
    accessorKey: "isActive",
    header: "Trạng thái",
    cell: ({ row }) => (
      <StatusBadge
        tone={row.original.isActive ? "success" : "warning"}
        label={row.original.isActive ? "Hoạt động" : "Tạm ngưng"}
      />
    )
  },
  {
    id: "actions",
    cell: ({ row }) => <UserActions user={row.original} />
  }
];

export function UsersTable() {
  const table = useDataTableState();
  const [role, setRole] = useState("");
  const [sort] = table.sorting;
  const users = useQuery(usersOptions({
    ...table.pagination,
    role: roles.find(({ value }) => value === role)?.value,
    sortBy: sort ? "fullname" : "createdAt",
    order: sort && !sort.desc ? "asc" : "desc"
  }));

  if (users.isError) {
    return (
      <TableErrorState
        title="Không tải được người dùng"
        description="Đã xảy ra lỗi khi tải danh sách người dùng. Vui lòng thử lại."
        onRetry={() => users.refetch()}
      />
    );
  }

  const isFiltered = role !== "";
  const emptyState =
    !users.isPending && (users.data?.data.length ?? 0) === 0 ? (
      <TableEmptyState
        icon={isFiltered ? Users : UserPlus}
        title={isFiltered ? "Không có người dùng nào khớp bộ lọc" : "Chưa có người dùng nào"}
        description={
          isFiltered
            ? "Thử chọn vai trò khác hoặc chọn lại “Tất cả vai trò”."
            : "Tạo người dùng đầu tiên để bắt đầu quản lý truy cập phòng lab."
        }
      />
    ) : undefined;

  return (
    <DataTable
      {...table}
      columns={columns}
      data={users.data?.data ?? []}
      isLoading={users.isPending}
      pageCount={users.data?.meta.totalPages ?? 0}
      rowCount={users.data?.meta.totalCount ?? 0}
      emptyState={emptyState}
      toolbarActions={
        <>
          <ToolbarFilterSelect
            icon={Users}
            ariaLabel="Vai trò"
            placeholder="Tất cả vai trò"
            value={role}
            options={roleOptions}
            onValueChange={(next) => {
              setRole(next);
              table.onPaginationChange({ ...table.pagination, pageIndex: 0 });
            }}
          />
          <CreateUserDialog />
        </>
      }
    />
  );
}

function CreateUserDialog() {
  const [open, setOpen] = useState(false);
  const create = useMutation(userMutations.create());

  const form = useAppForm({
    defaultValues: {
      email: "",
      fullname: "",
      password: "",
      role: "STUDENT",
      studentId: "",
      isActive: true,
      canRegisterDevice: true
    } satisfies CreateUserFormValues as CreateUserFormValues,
    validators: {
      onSubmit: createUserFormSchema
    },
    onSubmit: async ({ value }) => {
      await create.mutateAsync({
        email: value.email,
        fullname: value.fullname,
        password: value.password,
        role: value.role,
        studentId: value.studentId.trim() || undefined,
        isActive: value.isActive,
        canRegisterDevice: value.canRegisterDevice
      });
      setOpen(false);
      form.reset();
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="size-4" />
          Tạo người dùng
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tạo người dùng mới</DialogTitle>
          <DialogDescription>Thêm một tài khoản mới vào hệ thống</DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField name="email">
              {(field) => (
                <field.Input label="Email" placeholder="user@example.com" autoComplete="email" />
              )}
            </form.AppField>

            <form.AppField name="fullname">
              {(field) => <field.Input label="Họ tên" placeholder="Nguyễn Văn A" />}
            </form.AppField>

            <form.AppField name="password">
              {(field) => (
                <field.Password
                  label="Mật khẩu"
                  description="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                  placeholder="••••••••"
                />
              )}
            </form.AppField>

            <form.AppField name="role">
              {(field) => <field.Select label="Vai trò" placeholder="Chọn vai trò" options={roleOptions} />}
            </form.AppField>

            <form.AppField name="studentId">
              {(field) => <field.Input label="Mã sinh viên (tùy chọn)" placeholder="SV001" />}
            </form.AppField>

            <form.AppField name="isActive">
              {(field) => <field.Switch label="Tài khoản hoạt động" />}
            </form.AppField>

            <form.AppField name="canRegisterDevice">
              {(field) => <field.Switch label="Cho phép đăng ký thiết bị" />}
            </form.AppField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <form.Submit isPending={create.isPending} loadingText="Đang tạo...">
                Tạo
              </form.Submit>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}

function EditUserDialog({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const update = useMutation(userMutations.update());

  const form = useAppForm({
    defaultValues: {
      fullname: user.fullname,
      role: roles.find(({ value }) => value === user.role)?.value ?? "STUDENT",
      isActive: user.isActive,
      canRegisterDevice: user.canRegisterDevice
    } satisfies EditUserFormValues as EditUserFormValues,
    validators: {
      onSubmit: editUserFormSchema
    },
    onSubmit: async ({ value }) => {
      await update.mutateAsync({ params: { id: user.id }, body: value });
      setOpen(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <Pencil />
          Chỉnh sửa
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa người dùng</DialogTitle>
          <DialogDescription>Cập nhật thông tin của {user.email}</DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField name="fullname">
              {(field) => <field.Input label="Họ tên" placeholder="Nguyễn Văn A" />}
            </form.AppField>

            <form.AppField name="role">
              {(field) => <field.Select label="Vai trò" placeholder="Chọn vai trò" options={roleOptions} />}
            </form.AppField>

            <form.AppField name="isActive">
              {(field) => <field.Switch label="Tài khoản hoạt động" />}
            </form.AppField>

            <form.AppField name="canRegisterDevice">
              {(field) => <field.Switch label="Cho phép đăng ký thiết bị" />}
            </form.AppField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <form.Submit isPending={update.isPending} loadingText="Đang cập nhật...">
                Cập nhật
              </form.Submit>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}

function ResetUserPasswordDialog({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const changePassword = useMutation(userMutations.changePassword());

  const form = useAppForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: ""
    } satisfies ResetPasswordFormValues as ResetPasswordFormValues,
    validators: {
      onSubmit: resetPasswordFormSchema
    },
    onSubmit: async ({ value }) => {
      await changePassword.mutateAsync({
        params: { id: user.id },
        body: { newPassword: value.newPassword }
      });
      setOpen(false);
      form.reset();
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <KeyRound />
          Đặt lại mật khẩu
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Đặt lại mật khẩu</DialogTitle>
          <DialogDescription>Cấp mật khẩu mới cho {user.fullname} ({user.email})</DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField name="newPassword">
              {(field) => (
                <field.Password
                  label="Mật khẩu mới"
                  description="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                  placeholder="••••••••"
                />
              )}
            </form.AppField>

            <form.AppField name="confirmPassword">
              {(field) => (
                <field.Password
                  label="Nhập lại mật khẩu mới"
                  autoComplete="new-password"
                  placeholder="••••••••"
                />
              )}
            </form.AppField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <form.Submit isPending={changePassword.isPending} loadingText="Đang đặt lại...">
                Đặt lại mật khẩu
              </form.Submit>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}

function DeleteUserDialog({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const remove = useMutation(userMutations.delete());

  const handleDelete = async () => {
    await remove.mutateAsync({ id: user.id });
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()} onClick={() => setOpen(true)}>
        <Trash2 />
        Xóa
      </DropdownMenuItem>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn có chắc chắn muốn xóa người dùng <strong>{user.fullname}</strong> ({user.email})?
            <br />
            Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={remove.isPending}>
            {remove.isPending ? "Đang xóa..." : "Xóa"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function UserActions({ user }: { user: User }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8">
          <span className="sr-only">Mở menu</span>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Hành động</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <EditUserDialog user={user} />
        <ResetUserPasswordDialog user={user} />
        <DropdownMenuItem
          onSelect={() => {
            void navigator.clipboard.writeText(user.id)
              .then(() => toast.success("Đã sao chép mã người dùng"))
              .catch(() => toast.error("Không thể sao chép mã người dùng"));
          }}
        >
          <Copy /> Sao chép mã người dùng
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DeleteUserDialog user={user} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
