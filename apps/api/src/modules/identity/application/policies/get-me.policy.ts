import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { GetMeResource } from "@labgate/api/modules/identity/application/policies/get-me-resource.resolver";
import { ROLES } from "@labgate/shared";

export const GetMePolicy = policy("identity.get_me")
  .subject(CallerSubject)
  .resource(GetMeResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("identity.get_me.self")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
