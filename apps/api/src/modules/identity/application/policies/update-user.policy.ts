import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { ROLES } from "@labgate/shared";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";

export const UpdateUserPolicy = policy("identity.update_user")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.SUPER_ADMIN))
  .build();
