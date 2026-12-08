import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { InternalGrantAccessResource } from "@labgate/api/modules/access-control/application/policies/internal-grant-access-resource.resolver";
import { ROLES, DEVICE_STATUS, ROOM_STATUS } from "@labgate/shared";

export const InternalGrantAccessPolicy = policy("access.internal_grant")
  .subject(CallerSubject)
  .resource(InternalGrantAccessResource)
  .rule(
    and(
      // Device must belong to caller
      rule("internal_grant.device_ownership")
        .subject<{ id: string }>()
        .resource<{ deviceUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.deviceUserId),

      // Device must be active
      rule("internal_grant.device_active")
        .resource<{ deviceStatus: string }>()
        .check(({ resource }) => resource.deviceStatus === DEVICE_STATUS.ACTIVE),

      // Room must be active (admins exempt)
      or(
        hasRole(ROLES.SUPER_ADMIN),
        rule("internal_grant.room_active")
          .resource<{ roomStatus: string }>()
          .check(({ resource }) => resource.roomStatus === ROOM_STATUS.ACTIVE)
      ),

      // Must be within operating hours if configured (admins exempt)
      or(
        hasRole(ROLES.SUPER_ADMIN),
        rule("internal_grant.operating_hours")
          .resource<{
            roomOperatingHoursStart: string | null;
            roomOperatingHoursEnd: string | null;
            requestTimestamp: string;
          }>()
          .check(({ resource }) => {
            if (!resource.roomOperatingHoursStart || !resource.roomOperatingHoursEnd) {
              return true; // No restrictions
            }
            const timeStr = new Date(resource.requestTimestamp).toTimeString().substring(0, 5); // "HH:MM"
            return (
              timeStr >= resource.roomOperatingHoursStart && timeStr <= resource.roomOperatingHoursEnd
            );
          })
      ),

      // Access check: either role-based OR explicit access
      or(
        // Students can access general labs (non-restricted rooms)
        and(
          hasRole(ROLES.STUDENT),
          rule("internal_grant.not_restricted")
            .resource<{ requiresExplicitAccess: boolean }>()
            .check(({ resource }) => !resource.requiresExplicitAccess)
        ),
        // Instructors can access rooms they manage
        and(
          hasRole(ROLES.INSTRUCTOR),
          rule("internal_grant.instructor_manages_room")
            .subject<{ id: string }>()
            .resource<{ roomManagerId: string | null }>()
            .check(({ subject, resource }) => resource.roomManagerId === subject.id)
        ),
        // Super admin can access all rooms
        hasRole(ROLES.SUPER_ADMIN),
        // Explicit room access granted (applies to any role)
        rule("internal_grant.explicit_access")
          .resource<{ hasExplicitAccess: boolean }>()
          .check(({ resource }) => resource.hasExplicitAccess)
      )
    )
  )
  .build();
