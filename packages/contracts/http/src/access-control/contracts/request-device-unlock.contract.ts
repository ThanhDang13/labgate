import { contract } from "@yasa/dsl-http";
import {
  requestDeviceUnlockBodySchema,
  requestDeviceUnlockResponseSchema
} from "../schemas/request-device-unlock.schema";

export const requestDeviceUnlockContract = contract("device.request_unlock")
  .post("/devices/unlock-request")
  .version("v1")
  .status(200)
  .summary("Request device registration unlock")
  .description(
    "Raises (or returns the existing pending) device unlock request for the authenticated user. " +
      "An admin must approve it before device re-registration is allowed."
  )
  .protected("jwt")
  .body(requestDeviceUnlockBodySchema)
  .response(requestDeviceUnlockResponseSchema)
  .build();
