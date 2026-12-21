import { and, or, policy, resolver, rule, type ResolveOf } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { ROLES } from "@labgate/shared";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import type { GetMyDeviceQueryPayload } from "@labgate/api/modules/access-control/application/queries/get-my-device.query";

const GetMyDeviceResource = resolver("get_my_device")
  .resource<{ requestedUserId: string }>()
  .payload<GetMyDeviceQueryPayload>();

export class GetMyDeviceResourceResolver extends GetMyDeviceResource.implement() {
  override readonly resolve: ResolveOf<typeof GetMyDeviceResource> = async ({ payload }) => ({
    requestedUserId: payload.userId
  });
}

export const GetMyDevicePolicy = policy("device.get_my")
  .subject(CallerSubject)
  .resource(GetMyDeviceResource)
  .rule(
    and(
      or(hasRole(ROLES.STUDENT), hasRole(ROLES.INSTRUCTOR), hasRole(ROLES.SUPER_ADMIN)),
      rule("device.get_my_self")
        .subject<{ id: string }>()
        .resource<{ requestedUserId: string }>()
        .check(({ subject, resource }) => subject.id === resource.requestedUserId)
    )
  )
  .build();
