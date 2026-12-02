import { createZodDto } from "@yasa/nest-http";
import {
  listAccessLogsQuerySchema,
  listAccessLogsResponseSchema
} from "@labgate/contracts-http/access-control";

export class ListAccessLogsQueryDto extends createZodDto(listAccessLogsQuerySchema) {}
export class ListAccessLogsOutputDto extends createZodDto(listAccessLogsResponseSchema) {}
