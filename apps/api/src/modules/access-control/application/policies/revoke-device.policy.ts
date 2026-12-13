import { policy } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { ROLES } from "@labgate/shared";

// Admin-only: JWT ownership alone must not revoke a device (device = the lab pass).
// Device owners migrate their device via signed self-revoke (POST /devices/self-revoke),
// which keeps the registration lifecycle under admin control for lost/stolen cases.
export const RevokeDevicePolicy = policy("device.revoke")
  .subject(CallerSubject)
  .rule(hasRole(ROLES.SUPER_ADMIN))
  .build();
