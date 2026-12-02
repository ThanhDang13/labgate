import { createZodDto } from "@yasa/nest-http";
import {
  revokeRoomAccessParamsSchema,
  revokeRoomAccessResponseSchema
} from "@labgate/contracts-http/access-control";

export class RevokeRoomAccessParamsDto extends createZodDto(revokeRoomAccessParamsSchema) {}
export class RevokeRoomAccessOutputDto extends createZodDto(revokeRoomAccessResponseSchema) {}
