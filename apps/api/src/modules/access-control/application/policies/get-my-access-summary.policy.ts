import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { GetMyAccessSummaryResource } from "@labgate/api/modules/access-control/application/policies/get-my-access-summary-resource.resolver";
import { ROLES } from "@labgate/shared";

export const GetMyAccessSummaryPolicy = policy("access_logs.my_summary")
  .subject(CallerSubject)
  .resource(GetMyAccessSummaryResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("access_logs.my_own_summary")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
