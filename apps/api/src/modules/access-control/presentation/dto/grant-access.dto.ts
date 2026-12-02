import { createZodDto } from "@yasa/nest-http";
import { grantAccessContract } from "@labgate/contracts-http/access-control";

export class GrantAccessInputDto extends createZodDto(grantAccessContract.getBody()) {}

export class GrantAccessOutputDto extends createZodDto(grantAccessContract.getResponse()) {}
