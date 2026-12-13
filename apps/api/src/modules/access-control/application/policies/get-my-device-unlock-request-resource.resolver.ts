import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { GetMyDeviceUnlockRequestQueryPayload } from "@labgate/api/modules/access-control/application/queries/get-my-device-unlock-request.query";

export const GetMyDeviceUnlockRequestResource = resolver("getmydeviceunlockrequest")
  .resource<{
    requestedUserId: string;
  }>()
  .payload<GetMyDeviceUnlockRequestQueryPayload>();

export class GetMyDeviceUnlockRequestResourceResolver
  extends GetMyDeviceUnlockRequestResource.implement()
{
  override readonly resolve: ResolveOf<typeof GetMyDeviceUnlockRequestResource> = async ({
    payload
  }) => {
    return {
      requestedUserId: payload.userId
    };
  };
}
