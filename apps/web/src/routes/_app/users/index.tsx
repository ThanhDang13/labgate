import { createFileRoute } from "@tanstack/react-router";
import { CreateUserDialog, UsersTable } from "@labgate/web/components/users-table";
import { PageHeader } from "@labgate/web/components/management/shared";
import { requireAdmin } from "@labgate/web/lib/tanstack/require-admin";
import { usersOptions } from "@labgate/web/lib/tanstack/options/identity";

export const Route = createFileRoute("/_app/users/")({
  beforeLoad: requireAdmin,
  loader: ({ context }) =>
    context.queryClient.prefetchQuery(
      usersOptions({ pageIndex: 0, pageSize: 10, order: "desc", sortBy: "createdAt" })
    ),
  component: UsersPage
});

function UsersPage() {
  return (
    <>
      <PageHeader title="Người dùng" description="Quản lý tài khoản, vai trò và quyền đăng ký thiết bị.">
        <CreateUserDialog />
      </PageHeader>
      <UsersTable />
    </>
  );
}
