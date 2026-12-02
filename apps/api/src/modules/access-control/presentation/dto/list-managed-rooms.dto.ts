import { createZodDto } from "@yasa/nest-http";
import { listManagedRoomsContract } from "@labgate/contracts-http/access-control";

export class ListManagedRoomsQueryDto extends createZodDto(listManagedRoomsContract.getQuery()) {}
export class ListManagedRoomsOutputDto extends createZodDto(listManagedRoomsContract.getResponse()) {}
