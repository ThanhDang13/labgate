import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ListDeviceAuditLogsResource } from "@labgate/api/modules/access-control/application/policies/list-device-audit-logs-resource.resolver";
import { ROLES } from "@labgate/shared";

export const ListDeviceAuditLogsPolicy = policy("device_audit_logs.list")
  .subject(CallerSubject)
  .resource(ListDeviceAuditLogsResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR)),
        rule("device_audit_logs.own_logs")
          .subject<{ id: string }>()
          .resource<{ requestedUserId: string | null }>()
          .check(({ subject, resource }) => {
            // User can only see their own device audit logs
            return resource.requestedUserId === subject.id;
          })
      )
    )
  )
  .build();
