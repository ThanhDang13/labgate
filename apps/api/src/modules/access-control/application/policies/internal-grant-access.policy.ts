import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { InternalGrantAccessResource } from "@labgate/api/modules/access-control/application/policies/internal-grant-access-resource.resolver";
import { ROLES } from "@labgate/shared";

export const InternalGrantAccessPolicy = policy("access.internal_grant")
  .subject(CallerSubject)
  .resource(InternalGrantAccessResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      hasRole(ROLES.INSTRUCTOR),
      and(
        hasRole(ROLES.STUDENT),
        or(
          rule("student.room_not_restricted")
            .resource<{ requiresExplicitAccess: boolean }>()
            .check(({ resource }) => !resource.requiresExplicitAccess),
          rule("student.has_explicit_access")
            .subject<{ id: string }>()
            .resource<{ hasExplicitAccess: boolean }>()
            .check(({ resource }) => resource.hasExplicitAccess)
        ),
        rule("student.within_operating_hours")
          .resource<{ withinOperatingHours: boolean }>()
          .check(({ resource }) => resource.withinOperatingHours)
      )
    )
  )
  .build();
