import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ListAccessLogsResource } from "@labgate/api/modules/access-control/application/policies/list-access-logs-resource.resolver";
import { ROLES } from "@labgate/shared";

export const ListAccessLogsPolicy = policy("access_logs.list")
  .subject(CallerSubject)
  .resource(ListAccessLogsResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("access_logs.instructor_manages_room")
          .resource<{ managedRoomIds: string[]; requestedRoomId: string | null }>()
          .check(({ resource }) => {
            if (!resource.requestedRoomId) {
              return false;
            }
            return resource.managedRoomIds.includes(resource.requestedRoomId);
          })
      )
    )
  )
  .build();
