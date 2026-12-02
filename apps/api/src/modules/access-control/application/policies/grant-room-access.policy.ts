import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { GrantRoomAccessResource } from "@labgate/api/modules/access-control/application/policies/grant-room-access-resource.resolver";
import { ROLES } from "@labgate/shared";

export const GrantRoomAccessPolicy = policy("room_access.grant")
  .subject(CallerSubject)
  .resource(GrantRoomAccessResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("room_access.instructor_manages")
          .subject<{ id: string }>()
          .resource<{ roomManagerInstructorId: string | null }>()
          .check(({ subject, resource }) => resource.roomManagerInstructorId === subject.id)
      )
    )
  )
  .build();
