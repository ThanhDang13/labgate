import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { RequestDeviceUnlockResource } from "@labgate/api/modules/access-control/application/policies/request-device-unlock-resource.resolver";
import { ROLES } from "@labgate/shared";

export const RequestDeviceUnlockPolicy = policy("device.request_unlock")
  .subject(CallerSubject)
  .resource(RequestDeviceUnlockResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("device.unlock_request.self")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
