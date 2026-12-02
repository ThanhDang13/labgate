import { createZodDto } from "@yasa/nest-http";
import {
  listRoomAccessParamsSchema,
  listRoomAccessResponseSchema
} from "@labgate/contracts-http/access-control";

export class ListRoomAccessParamsDto extends createZodDto(listRoomAccessParamsSchema) {}
export class ListRoomAccessOutputDto extends createZodDto(listRoomAccessResponseSchema) {}
