import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ListMyAccessLogsResource } from "@labgate/api/modules/access-control/application/policies/list-my-access-logs-resource.resolver";
import { ROLES } from "@labgate/shared";

export const ListMyAccessLogsPolicy = policy("access_logs.list_mine")
  .subject(CallerSubject)
  .resource(ListMyAccessLogsResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("access_logs.my_own_logs")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
