import { createZodDto } from "@yasa/nest-http";
import {
  listRoomManagersParamsSchema,
  listRoomManagersResponseSchema
} from "@labgate/contracts-http/access-control";

export class ListRoomManagersParamsDto extends createZodDto(listRoomManagersParamsSchema) {}
export class ListRoomManagersOutputDto extends createZodDto(listRoomManagersResponseSchema) {}
