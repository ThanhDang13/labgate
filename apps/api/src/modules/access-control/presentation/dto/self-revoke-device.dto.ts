import { createZodDto } from "@yasa/nest-http";
import { selfRevokeDeviceContract } from "@labgate/contracts-http/access-control";

export class SelfRevokeDeviceInputDto extends createZodDto(selfRevokeDeviceContract.getBody()) {}
export class SelfRevokeDeviceOutputDto extends createZodDto(
  selfRevokeDeviceContract.getResponse()
) {}
