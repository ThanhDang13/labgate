import { createZodDto } from "@yasa/nest-http";
import { initSuperadminContract } from "@labgate/contracts-http/identity";

export class InitSuperadminInputDto extends createZodDto(initSuperadminContract.getBody()) {}

export class InitSuperadminOutputDto extends createZodDto(initSuperadminContract.getResponse()) {}
