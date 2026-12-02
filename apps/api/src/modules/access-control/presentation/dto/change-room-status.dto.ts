import { createZodDto } from "@yasa/nest-http";
import { changeRoomStatusContract } from "@labgate/contracts-http/access-control";

export class ChangeRoomStatusParamsDto extends createZodDto(changeRoomStatusContract.getParams()) {}
export class ChangeRoomStatusInputDto extends createZodDto(changeRoomStatusContract.getBody()) {}
export class ChangeRoomStatusOutputDto extends createZodDto(changeRoomStatusContract.getResponse()) {}
