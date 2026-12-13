import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { GetMeQueryPayload } from "@labgate/api/modules/identity/application/queries/get-me.query";

export const GetMeResource = resolver("getme")
  .resource<{
    requestedUserId: string;
  }>()
  .payload<GetMeQueryPayload>();

export class GetMeResourceResolver extends GetMeResource.implement() {
  override readonly resolve: ResolveOf<typeof GetMeResource> = async ({ payload }) => {
    return {
      requestedUserId: payload.userId
    };
  };
}
