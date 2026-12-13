import { contract } from "@yasa/dsl-http";
import { selfRevokeDeviceSchema, selfRevokeDeviceResponseSchema } from "../schemas/self-revoke-device.schema";

export const selfRevokeDeviceContract = contract("device.self_revoke")
  .post("/devices/self-revoke")
  .version("v1")
  .status(200)
  .summary("Self-revoke device (signed)")
  .description(
    "The device revokes itself with proof of possession: the caller signs the exact string " +
      "`${deviceId}:${timestamp}` with the device private key; timestamp must be within ±5 minutes " +
      "of server time. On success the device is revoked AND device registration is unlocked " +
      "(no admin unlock needed) so the user can register a replacement device."
  )
  .protected("jwt")
  .body(selfRevokeDeviceSchema)
  .response(selfRevokeDeviceResponseSchema)
  .build();
