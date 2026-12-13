import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ROLES } from "@labgate/shared";

export const ListDeviceUnlockRequestsPolicy = policy("device.list_unlock_requests")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.SUPER_ADMIN))
  .build();
