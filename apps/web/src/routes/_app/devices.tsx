import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireAdmin } from "@labgate/web/lib/tanstack/require-admin";

export const Route = createFileRoute("/_app/devices")({
  beforeLoad: requireAdmin,
  component: Outlet
});
