import { createZodDto } from "@yasa/nest-http";
import { getReaderContract } from "@labgate/contracts-http/access-control";

export class GetReaderParamsDto extends createZodDto(getReaderContract.getParams()) {}
export class GetReaderOutputDto extends createZodDto(getReaderContract.getResponse()) {}
