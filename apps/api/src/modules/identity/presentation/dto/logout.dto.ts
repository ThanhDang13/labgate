import { createZodDto } from "@yasa/nest-http";
import { logoutContract } from "@labgate/contracts-http/identity";

export class LogoutInputDto extends createZodDto(logoutContract.getBody()) {}

export class LogoutOutputDto extends createZodDto(logoutContract.getResponse()) {}
