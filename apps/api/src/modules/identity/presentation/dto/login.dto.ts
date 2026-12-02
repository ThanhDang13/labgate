import { createZodDto } from "@yasa/nest-http";
import { loginContract } from "@labgate/contracts-http/identity";

export class LoginInputDto extends createZodDto(loginContract.getBody()) {}

export class LoginOutputDto extends createZodDto(loginContract.getResponse()) {}
