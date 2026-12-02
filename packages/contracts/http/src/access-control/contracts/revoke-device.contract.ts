import { contract } from "@yasa/dsl-http";
import { revokeDeviceParamsSchema, revokeDeviceResponseSchema } from "../schemas/revoke-device.schema";

export const revokeDeviceContract = contract("device.revoke")
  .delete("/devices/:deviceId")
  .version("v1")
  .status(200)
  .summary("Revoke device")
  .description("Revoke a device, making it inactive (SUPER_ADMIN or device owner)")
  .protected("jwt")
  .params(revokeDeviceParamsSchema)
  .response(revokeDeviceResponseSchema)
  .build();
