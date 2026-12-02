import { createZodDto } from "@yasa/nest-http";
import { createRoomContract } from "@labgate/contracts-http/access-control";

export class CreateRoomInputDto extends createZodDto(createRoomContract.getBody()) {}
export class CreateRoomOutputDto extends createZodDto(createRoomContract.getResponse()) {}
