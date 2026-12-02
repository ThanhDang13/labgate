import { createZodDto } from "@yasa/nest-http";
import { updateRoomContract } from "@labgate/contracts-http/access-control";

export class UpdateRoomParamsDto extends createZodDto(updateRoomContract.getParams()) {}
export class UpdateRoomInputDto extends createZodDto(updateRoomContract.getBody()) {}
export class UpdateRoomOutputDto extends createZodDto(updateRoomContract.getResponse()) {}
