import { createZodDto } from "@yasa/nest-http";
import { refreshContract } from "@labgate/contracts-http/identity";

export class RefreshInputDto extends createZodDto(refreshContract.getBody()) {}

export class RefreshOutputDto extends createZodDto(refreshContract.getResponse()) {}
