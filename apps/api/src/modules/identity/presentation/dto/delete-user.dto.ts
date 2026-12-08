import { createZodDto } from "@yasa/nest-http";
import { deleteUserResponseSchema } from "@labgate/contracts-http/identity";

export class DeleteUserOutputDto extends createZodDto(deleteUserResponseSchema) {}
