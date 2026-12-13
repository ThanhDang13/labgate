import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { GetMyAccessSummaryQueryPayload } from "@labgate/api/modules/access-control/application/queries/get-my-access-summary.query";

export const GetMyAccessSummaryResource = resolver("getmyaccesssummary")
  .resource<{
    requestedUserId: string;
  }>()
  .payload<GetMyAccessSummaryQueryPayload>();

export class GetMyAccessSummaryResourceResolver extends GetMyAccessSummaryResource.implement() {
  override readonly resolve: ResolveOf<typeof GetMyAccessSummaryResource> = async ({ payload }) => {
    return {
      requestedUserId: payload.userId
    };
  };
}
