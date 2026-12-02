import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ROLES } from "@labgate/shared";

export const ListManagedRoomsPolicy = policy("room.list_managed")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.INSTRUCTOR))
  .build();
