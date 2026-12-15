import { contract } from "@yasa/dsl-http";
import {
  rejectDeviceUnlockRequestParamsSchema,
  rejectDeviceUnlockRequestResponseSchema
} from "../schemas/reject-device-unlock-request.schema";

export const rejectDeviceUnlockRequestContract = contract("device.reject_unlock_request")
  .post("/devices/unlock-requests/:requestId/reject")
  .version("v1")
  .status(200)
  .summary("Reject a pending device unlock request without changing the registration lock")
  .protected("jwt")
  .params(rejectDeviceUnlockRequestParamsSchema)
  .response(rejectDeviceUnlockRequestResponseSchema)
  .build();
