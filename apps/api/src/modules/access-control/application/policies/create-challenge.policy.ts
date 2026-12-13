import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { CreateChallengeResource } from "@labgate/api/modules/access-control/application/policies/create-challenge-resource.resolver";
import { ROLES } from "@labgate/shared";

export const CreateChallengePolicy = policy("device.create_challenge")
  .subject(CallerSubject)
  .resource(CreateChallengeResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("create_challenge.registration_locked")
        .resource<{ canRegisterDevice: boolean }>()
        .check(({ resource }) => resource.canRegisterDevice)
    )
  )
  .build();
