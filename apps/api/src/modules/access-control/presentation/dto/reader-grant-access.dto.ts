import { createZodDto } from "@yasa/nest-http";
import { readerGrantAccessContract } from "@labgate/contracts-http/access-control";

export class ReaderGrantAccessInputDto extends createZodDto(readerGrantAccessContract.getBody()) {}
export class ReaderGrantAccessOutputDto extends createZodDto(readerGrantAccessContract.getResponse()) {}
