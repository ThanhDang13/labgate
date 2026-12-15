import { redirect } from "@tanstack/react-router";

export function requireAdmin({ context }: { context: { admin: boolean } }) {
  if (!context.admin) throw redirect({ to: "/", replace: true });
}
