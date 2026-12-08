import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { RegisterDeviceResource } from "./register-device-resource.resolver";
import { ROLES, CHALLENGE_STATUS } from "@labgate/shared";

export const RegisterDevicePolicy = policy("device.register")
  .subject(CallerSubject)
  .resource(RegisterDeviceResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("register.challenge_ownership")
        .subject<{ id: string }>()
        .resource<{ challengeUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.challengeUserId),
      rule("register.challenge_pending")
        .resource<{ challengeStatus: string }>()
        .check(({ resource }) => resource.challengeStatus === CHALLENGE_STATUS.PENDING),
      rule("register.device_registration_allowed")
        .resource<{ canRegisterDevice: boolean }>()
        .check(({ resource }) => resource.canRegisterDevice)
    )
  )
  .build();
