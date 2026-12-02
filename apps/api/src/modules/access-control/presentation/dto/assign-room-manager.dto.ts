import { createZodDto } from "@yasa/nest-http";
import {
  assignRoomManagerParamsSchema,
  assignRoomManagerRequestSchema,
  assignRoomManagerResponseSchema
} from "@labgate/contracts-http/access-control";

export class AssignRoomManagerParamsDto extends createZodDto(assignRoomManagerParamsSchema) {}
export class AssignRoomManagerInputDto extends createZodDto(assignRoomManagerRequestSchema) {}
export class AssignRoomManagerOutputDto extends createZodDto(assignRoomManagerResponseSchema) {}
