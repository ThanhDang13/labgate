import { createZodDto } from "@yasa/nest-http";
import { updateUserSchema, updateUserResponseSchema } from "@labgate/contracts-http/identity";

export class UpdateUserInputDto extends createZodDto(updateUserSchema) {}
export class UpdateUserOutputDto extends createZodDto(updateUserResponseSchema) {}
