import { createZodDto } from "@yasa/nest-http";
import { revokeReaderContract } from "@labgate/contracts-http/access-control";

export class RevokeReaderParamsDto extends createZodDto(revokeReaderContract.getParams()) {}
export class RevokeReaderOutputDto extends createZodDto(revokeReaderContract.getResponse()) {}
