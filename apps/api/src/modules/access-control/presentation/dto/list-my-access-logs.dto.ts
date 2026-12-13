import { createZodDto } from "@yasa/nest-http";
import {
  listMyAccessLogsQuerySchema,
  listMyAccessLogsResponseSchema
} from "@labgate/contracts-http/access-control";

export class ListMyAccessLogsQueryDto extends createZodDto(listMyAccessLogsQuerySchema) {}
export class ListMyAccessLogsOutputDto extends createZodDto(listMyAccessLogsResponseSchema) {}
