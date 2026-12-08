import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { ROLES } from "@labgate/shared";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";

export const ChangePasswordPolicy = policy("identity.change_password")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.SUPER_ADMIN))
  .build();
