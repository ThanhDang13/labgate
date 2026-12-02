import { createZodDto } from "@yasa/nest-http";
import { listReadersContract } from "@labgate/contracts-http/access-control";

export class ListReadersOutputDto extends createZodDto(listReadersContract.getResponse()) {}
