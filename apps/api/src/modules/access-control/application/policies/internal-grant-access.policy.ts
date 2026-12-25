import { policy, rule, and, or, withReasonCode } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { InternalGrantAccessResource } from "@labgate/api/modules/access-control/application/policies/internal-grant-access-resource.resolver";
import { ROLES, DEVICE_STATUS, ROOM_STATUS } from "@labgate/shared";
import { isWithinRoomOperatingHours } from "@labgate/api/modules/access-control/domain/services/room-operating-hours";

export const InternalGrantAccessPolicy = policy("access.internal_grant")
  .subject(CallerSubject)
  .resource(InternalGrantAccessResource)
  .rule(
    and(
      withReasonCode(
        "device.not_owned",
        rule("internal_grant.device_ownership")
          .subject<{ id: string }>()
          .resource<{ deviceUserId: string }>()
          .check(({ subject, resource }) => subject.id === resource.deviceUserId)
      ),
      withReasonCode(
        "user.inactive",
        rule("internal_grant.user_active")
          .resource<{ userActive: boolean }>()
          .check(({ resource }) => resource.userActive)
      ),
      withReasonCode(
        "device.inactive",
        rule("internal_grant.device_active")
          .resource<{ deviceStatus: string }>()
          .check(({ resource }) => resource.deviceStatus === DEVICE_STATUS.ACTIVE)
      ),
      withReasonCode(
        "room.inactive",
        or(
          hasRole(ROLES.SUPER_ADMIN),
          rule("internal_grant.room_active")
            .resource<{ roomStatus: string }>()
            .check(({ resource }) => resource.roomStatus === ROOM_STATUS.ACTIVE)
        )
      ),
      withReasonCode(
        "room.closed_hours",
        or(
          hasRole(ROLES.SUPER_ADMIN),
          rule("internal_grant.operating_hours")
            .resource<{
              roomOperatingHoursStart: string | null;
              roomOperatingHoursEnd: string | null;
              requestTimestamp: string;
            }>()
            .check(({ resource }) =>
              isWithinRoomOperatingHours(
                new Date(resource.requestTimestamp),
                resource.roomOperatingHoursStart,
                resource.roomOperatingHoursEnd
              )
            )
        )
      ),
      withReasonCode(
        "room.no_access",
        or(
          and(
            hasRole(ROLES.STUDENT),
            rule("internal_grant.not_restricted")
              .resource<{ requiresExplicitAccess: boolean }>()
              .check(({ resource }) => !resource.requiresExplicitAccess)
          ),
          and(
            hasRole(ROLES.INSTRUCTOR),
            rule("internal_grant.instructor_manages_room")
              .subject<{ id: string }>()
              .resource<{ roomManagerIds: string[] }>()
              .check(({ subject, resource }) => resource.roomManagerIds.includes(subject.id))
          ),
          hasRole(ROLES.SUPER_ADMIN),
          rule("internal_grant.explicit_access")
            .resource<{ hasExplicitAccess: boolean }>()
            .check(({ resource }) => resource.hasExplicitAccess)
        )
      )
    )
  )
  .build();
