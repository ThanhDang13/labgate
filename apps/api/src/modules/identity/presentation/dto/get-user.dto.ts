import { createZodDto } from "@yasa/nest-http";
import { getUserResponseSchema } from "@labgate/contracts-http/identity";

export class GetUserOutputDto extends createZodDto(getUserResponseSchema) {}
