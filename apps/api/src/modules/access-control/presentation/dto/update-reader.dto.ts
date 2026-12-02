import { createZodDto } from "@yasa/nest-http";
import { updateReaderContract } from "@labgate/contracts-http/access-control";

export class UpdateReaderParamsDto extends createZodDto(updateReaderContract.getParams()) {}
export class UpdateReaderInputDto extends createZodDto(updateReaderContract.getBody()) {}
export class UpdateReaderOutputDto extends createZodDto(updateReaderContract.getResponse()) {}
