import { createZodDto } from "@yasa/nest-http";
import { createReaderContract } from "@labgate/contracts-http/access-control";

export class CreateReaderInputDto extends createZodDto(createReaderContract.getBody()) {}
export class CreateReaderOutputDto extends createZodDto(createReaderContract.getResponse()) {}
