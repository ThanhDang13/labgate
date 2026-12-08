import { createZodDto } from "@yasa/nest-http";
import { listUsersQuerySchema, listUsersResponseSchema } from "@labgate/contracts-http/identity";

export class ListUsersInputDto extends createZodDto(listUsersQuerySchema) {}
export class ListUsersOutputDto extends createZodDto(listUsersResponseSchema) {}
