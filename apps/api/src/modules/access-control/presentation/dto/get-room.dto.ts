import { createZodDto } from "@yasa/nest-http";
import { getRoomContract } from "@labgate/contracts-http/access-control";

export class GetRoomParamsDto extends createZodDto(getRoomContract.getParams()) {}
export class GetRoomOutputDto extends createZodDto(getRoomContract.getResponse()) {}
