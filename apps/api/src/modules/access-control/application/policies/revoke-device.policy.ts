import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { RevokeDeviceResource } from "@labgate/api/modules/access-control/application/policies/revoke-device-resource.resolver";
import { ROLES } from "@labgate/shared";

export const RevokeDevicePolicy = policy("device.revoke")
  .subject(CallerSubject)
  .resource(RevokeDeviceResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR)),
        rule("revoke.device_ownership")
          .subject<{ id: string }>()
          .resource<{ deviceUserId: string }>()
          .check(({ subject, resource }) => subject.id === resource.deviceUserId)
      )
    )
  )
  .build();
