import { getCurrentUserContract } from "@labgate/contracts-http/identity";
import { createZodDto } from "@yasa/nest-http";

export class GetCurrentUserOutputDto extends createZodDto(getCurrentUserContract.getResponse()) {}
