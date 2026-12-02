import { policy, rule } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { ROLES } from "@labgate/shared";
import { CallerSubject } from "./caller-subject.resolver";

export const AdminPolicy = policy("admin.access")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.SUPER_ADMIN))
  .build();

export const A = (role: string) =>
  rule("rbac.has_role")
    .subject<{ roles: readonly string[] }>()
    .check(({ subject, context }) => subject.roles.includes(role));
