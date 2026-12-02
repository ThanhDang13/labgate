import { createZodDto } from "@yasa/nest-http";
import {
  revokeRoomManagerParamsSchema,
  revokeRoomManagerResponseSchema
} from "@labgate/contracts-http/access-control";

export class RevokeRoomManagerParamsDto extends createZodDto(revokeRoomManagerParamsSchema) {}
export class RevokeRoomManagerOutputDto extends createZodDto(revokeRoomManagerResponseSchema) {}
