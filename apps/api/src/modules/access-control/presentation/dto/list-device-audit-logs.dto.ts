import { createZodDto } from "@yasa/nest-http";
import { listDeviceAuditLogsContract } from "@labgate/contracts-http/access-control";

export class ListDeviceAuditLogsInputDto extends createZodDto(
  listDeviceAuditLogsContract.getQuery()
) {}

export class ListDeviceAuditLogsOutputDto extends createZodDto(
  listDeviceAuditLogsContract.getResponse()
) {}
