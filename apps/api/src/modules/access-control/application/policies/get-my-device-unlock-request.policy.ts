import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { GetMyDeviceUnlockRequestResource } from "@labgate/api/modules/access-control/application/policies/get-my-device-unlock-request-resource.resolver";
import { ROLES } from "@labgate/shared";

export const GetMyDeviceUnlockRequestPolicy = policy("device.get_my_unlock_request")
  .subject(CallerSubject)
  .resource(GetMyDeviceUnlockRequestResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("device.unlock_request.mine_self")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
