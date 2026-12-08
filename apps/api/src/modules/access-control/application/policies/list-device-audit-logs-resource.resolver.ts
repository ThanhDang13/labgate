import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import type { ListDeviceAuditLogsQueryPayload } from "@labgate/api/modules/access-control/application/queries/list-device-audit-logs.query";

export const ListDeviceAuditLogsResource = resolver("listdeviceauditlogs")
  .resource<{
    requestedUserId: string | null;
  }>()
  .payload<ListDeviceAuditLogsQueryPayload>();

@Injectable()
export class ListDeviceAuditLogsResourceResolver extends ListDeviceAuditLogsResource.implement() {
  override readonly resolve: ResolveOf<typeof ListDeviceAuditLogsResource> = async ({ payload }) => {
    return {
      requestedUserId: payload.userId ?? null
    };
  };
}
