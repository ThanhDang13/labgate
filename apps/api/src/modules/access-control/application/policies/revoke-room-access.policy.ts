import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { RevokeRoomAccessResource } from "@labgate/api/modules/access-control/application/policies/revoke-room-access-resource.resolver";
import { ROLES } from "@labgate/shared";

export const RevokeRoomAccessPolicy = policy("room_access.revoke")
  .subject(CallerSubject)
  .resource(RevokeRoomAccessResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("revoke_room_access.instructor_manages_room")
          .subject<{ id: string }>()
          .resource<{ roomManagerInstructorId: string | null }>()
          .check(({ subject, resource }) => resource.roomManagerInstructorId === subject.id)
      )
    )
  )
  .build();
