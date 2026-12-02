import { createZodDto } from "@yasa/nest-http";
import {
  revokeDeviceParamsSchema,
  revokeDeviceResponseSchema
} from "@labgate/contracts-http/access-control";

export class RevokeDeviceParamsDto extends createZodDto(revokeDeviceParamsSchema) {}
export class RevokeDeviceOutputDto extends createZodDto(revokeDeviceResponseSchema) {}
