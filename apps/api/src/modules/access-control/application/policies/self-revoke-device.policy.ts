import { policy, rule, and } from "@yasa/nest-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { RevokeDeviceResource } from "@labgate/api/modules/access-control/application/policies/revoke-device-resource.resolver";

// Any authenticated user may self-revoke their own device with proof of possession;
// ownership is enforced by the same resolver as admin/owner revoke (JWT subject match),
// while possession of the device key is verified in the handler.
export const SelfRevokeDevicePolicy = policy("device.self_revoke")
  .subject(CallerSubject)
  .resource(RevokeDeviceResource)
  .rule(
    rule("self_revoke.device_ownership")
      .subject<{ id: string }>()
      .resource<{ deviceUserId: string }>()
      .check(({ subject, resource }) => subject.id === resource.deviceUserId)
  )
  .build();
