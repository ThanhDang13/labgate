import { createZodDto } from "@yasa/nest-http";
import { listRoomsContract } from "@labgate/contracts-http/access-control";

export class ListRoomsQueryDto extends createZodDto(listRoomsContract.getQuery()) {}
export class ListRoomsOutputDto extends createZodDto(listRoomsContract.getResponse()) {}
