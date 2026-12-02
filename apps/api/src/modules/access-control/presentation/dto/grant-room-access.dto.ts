import { createZodDto } from "@yasa/nest-http";
import { grantRoomAccessContract } from "@labgate/contracts-http/access-control";

export class GrantRoomAccessParamsDto extends createZodDto(grantRoomAccessContract.getParams()) {}
export class GrantRoomAccessInputDto extends createZodDto(grantRoomAccessContract.getBody()) {}
export class GrantRoomAccessOutputDto extends createZodDto(grantRoomAccessContract.getResponse()) {}
