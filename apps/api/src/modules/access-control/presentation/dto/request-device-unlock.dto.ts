import { createZodDto } from "@yasa/nest-http";
import { requestDeviceUnlockContract } from "@labgate/contracts-http/access-control";

export class RequestDeviceUnlockInputDto extends createZodDto(
  requestDeviceUnlockContract.getBody()
) {}
export class RequestDeviceUnlockOutputDto extends createZodDto(
  requestDeviceUnlockContract.getResponse()
) {}
