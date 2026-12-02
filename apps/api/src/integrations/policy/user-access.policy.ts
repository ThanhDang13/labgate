import { and, or, policy, rule } from "@yasa/nest-policy";
import { ROLES } from "@labgate/shared";
import { CallerSubject } from "./caller-subject.resolver";
import { UserResourceToken } from "./user-resource.resolver";
import { hasRole } from "@labgate/contracts-policy";

export const UserAccessPolicy = policy("user.access")
  .subject(CallerSubject)
  .resource(UserResourceToken)
  .rule(and(or(hasRole(ROLES.SUPER_ADMIN), hasRole(ROLES.INSTRUCTOR))))
  .build();
