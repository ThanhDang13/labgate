import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ListRoomAccessResource } from "@labgate/api/modules/access-control/application/policies/list-room-access-resource.resolver";
import { ROLES } from "@labgate/shared";

export const ListRoomAccessPolicy = policy("room_access.list")
  .subject(CallerSubject)
  .resource(ListRoomAccessResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("room_access.instructor_manages_room")
          .subject<{ id: string }>()
          .resource<{ roomManagerInstructorId: string | null }>()
          .check(({ subject, resource }) => resource.roomManagerInstructorId === subject.id)
      )
    )
  )
  .build();
