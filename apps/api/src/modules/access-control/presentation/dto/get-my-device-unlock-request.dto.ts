import { createZodDto } from "@yasa/nest-http";
import { getMyDeviceUnlockRequestContract } from "@labgate/contracts-http/access-control";

export class GetMyDeviceUnlockRequestOutputDto extends createZodDto(
  getMyDeviceUnlockRequestContract.getResponse()
) {}
