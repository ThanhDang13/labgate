import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { ListMyAccessLogsQueryPayload } from "@labgate/api/modules/access-control/application/queries/list-my-access-logs.query";

export const ListMyAccessLogsResource = resolver("listmyaccesslogs")
  .resource<{
    requestedUserId: string;
  }>()
  .payload<ListMyAccessLogsQueryPayload>();

export class ListMyAccessLogsResourceResolver extends ListMyAccessLogsResource.implement() {
  override readonly resolve: ResolveOf<typeof ListMyAccessLogsResource> = async ({ payload }) => {
    return {
      requestedUserId: payload.userId
    };
  };
}
