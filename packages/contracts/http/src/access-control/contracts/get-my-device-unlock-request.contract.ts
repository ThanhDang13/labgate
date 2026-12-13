import { contract } from "@yasa/dsl-http";
import { getMyDeviceUnlockRequestResponseSchema } from "../schemas/get-my-device-unlock-request.schema";

export const getMyDeviceUnlockRequestContract = contract("device.get_my_unlock_request")
  .get("/devices/unlock-requests/mine")
  .version("v1")
  .status(200)
  .summary("Get my latest device unlock request")
  .description(
    "Returns the authenticated user's latest unlock request (any status) so the client can show " +
      "live unlock status. 404 device.unlock_request.not_found if the user never requested one."
  )
  .protected("jwt")
  .response(getMyDeviceUnlockRequestResponseSchema)
  .build();
