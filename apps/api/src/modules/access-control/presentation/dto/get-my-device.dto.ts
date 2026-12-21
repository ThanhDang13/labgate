import { createZodDto } from "@yasa/nest-http";
import { getMyDeviceContract } from "@labgate/contracts-http/access-control";

export class GetMyDeviceOutputDto extends createZodDto(getMyDeviceContract.getResponse()) {}
