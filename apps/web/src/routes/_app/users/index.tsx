import { createFileRoute } from "@tanstack/react-router";
import { UsersTable } from "@labgate/web/components/users-table";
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
      <h1 className="text-2xl font-semibold tracking-tight">Người dùng</h1>
      <UsersTable />
    </>
  );
}
