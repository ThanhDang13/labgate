import { contract } from "@yasa/dsl-http";
import {
  approveDeviceUnlockRequestParamsSchema,
  approveDeviceUnlockRequestResponseSchema
} from "../schemas/approve-device-unlock-request.schema";

export const approveDeviceUnlockRequestContract = contract("device.approve_unlock_request")
  .post("/devices/unlock-requests/:requestId/approve")
  .version("v1")
  .status(200)
  .summary("Approve device unlock request")
  .description(
    "Approve a pending device unlock request, clearing the user's device registration lock (SUPER_ADMIN)"
  )
  .protected("jwt")
  .params(approveDeviceUnlockRequestParamsSchema)
  .response(approveDeviceUnlockRequestResponseSchema)
  .build();
