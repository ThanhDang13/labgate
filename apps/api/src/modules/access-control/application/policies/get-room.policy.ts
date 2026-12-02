import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { GetRoomResource } from "@labgate/api/modules/access-control/application/policies/get-room-resource.resolver";
import { ROLES, ROOM_STATUS, type RoomStatus } from "@labgate/shared";

export const GetRoomPolicy = policy("room.get")
  .subject(CallerSubject)
  .resource(GetRoomResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("room.instructor_manages")
          .subject<{ id: string }>()
          .resource<{ roomManagerInstructorId: string | null }>()
          .check(({ subject, resource }) => resource.roomManagerInstructorId === subject.id)
      ),
      and(
        hasRole(ROLES.STUDENT),
        rule("room.student_can_view")
          .resource<{
            roomStatus: RoomStatus | null;
            requiresExplicitAccess: boolean | null;
            explicitAccessUserId: string | null;
            explicitAccessExpiresAt: string | null;
          }>()
          .check(({ resource }) => {
            if (resource.roomStatus !== ROOM_STATUS.ACTIVE) return false;

            if (!resource.requiresExplicitAccess) return true;

            if (!resource.explicitAccessUserId) return false;

            if (!resource.explicitAccessExpiresAt) return true;

            return new Date(resource.explicitAccessExpiresAt) > new Date();
          })
      )
    )
  )
  .build();
