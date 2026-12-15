import { createZodDto } from "@yasa/nest-http";
import { rejectDeviceUnlockRequestContract } from "@labgate/contracts-http/access-control";

export class RejectDeviceUnlockRequestParamsDto extends createZodDto(
  rejectDeviceUnlockRequestContract.getParams()
) {}
export class RejectDeviceUnlockRequestOutputDto extends createZodDto(
  rejectDeviceUnlockRequestContract.getResponse()
) {}
