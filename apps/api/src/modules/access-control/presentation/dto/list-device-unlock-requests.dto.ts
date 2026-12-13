import { createZodDto } from "@yasa/nest-http";
import {
  listDeviceUnlockRequestsQuerySchema,
  listDeviceUnlockRequestsResponseSchema
} from "@labgate/contracts-http/access-control";

export class ListDeviceUnlockRequestsQueryDto extends createZodDto(
  listDeviceUnlockRequestsQuerySchema
) {}
export class ListDeviceUnlockRequestsOutputDto extends createZodDto(
  listDeviceUnlockRequestsResponseSchema
) {}
