import { createZodDto } from "@yasa/nest-http";
import { approveDeviceUnlockRequestContract } from "@labgate/contracts-http/access-control";

export class ApproveDeviceUnlockRequestParamsDto extends createZodDto(
  approveDeviceUnlockRequestContract.getParams()
) {}
export class ApproveDeviceUnlockRequestOutputDto extends createZodDto(
  approveDeviceUnlockRequestContract.getResponse()
) {}
