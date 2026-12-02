import { createZodDto } from "@yasa/nest-http";
import { listAllRoomsContract } from "@labgate/contracts-http/access-control";

export class ListAllRoomsQueryDto extends createZodDto(listAllRoomsContract.getQuery()) {}
export class ListAllRoomsOutputDto extends createZodDto(listAllRoomsContract.getResponse()) {}
