import { createZodDto } from "@yasa/nest-http";
import { changePasswordSchema, changePasswordResponseSchema } from "@labgate/contracts-http/identity";

export class ChangePasswordInputDto extends createZodDto(changePasswordSchema) {}
export class ChangePasswordOutputDto extends createZodDto(changePasswordResponseSchema) {}
