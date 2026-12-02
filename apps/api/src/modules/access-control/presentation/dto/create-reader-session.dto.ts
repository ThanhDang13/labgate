import { createZodDto } from "@yasa/nest-http";
import { createReaderSessionContract } from "@labgate/contracts-http/access-control";

export class CreateReaderSessionInputDto extends createZodDto(createReaderSessionContract.getBody()) {}
export class CreateReaderSessionOutputDto extends createZodDto(createReaderSessionContract.getResponse()) {}
