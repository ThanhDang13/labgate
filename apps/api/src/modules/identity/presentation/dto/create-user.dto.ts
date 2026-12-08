import { createZodDto } from "@yasa/nest-http";
import { createUserSchema, createUserResponseSchema } from "@labgate/contracts-http/identity";

export class CreateUserInputDto extends createZodDto(createUserSchema) {}
export class CreateUserOutputDto extends createZodDto(createUserResponseSchema) {}
