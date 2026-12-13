import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { RequestDeviceUnlockCommandPayload } from "@labgate/api/modules/access-control/application/commands/request-device-unlock.command";

export const RequestDeviceUnlockResource = resolver("requestdeviceunlock")
  .resource<{
    requestedUserId: string;
  }>()
  .payload<RequestDeviceUnlockCommandPayload>();

export class RequestDeviceUnlockResourceResolver extends RequestDeviceUnlockResource.implement() {
  override readonly resolve: ResolveOf<typeof RequestDeviceUnlockResource> = async ({
    payload
  }) => {
    return {
      requestedUserId: payload.userId
    };
  };
}
