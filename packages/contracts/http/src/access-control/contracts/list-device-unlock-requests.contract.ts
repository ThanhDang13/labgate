import { contract } from "@yasa/dsl-http";
import {
  listDeviceUnlockRequestsQuerySchema,
  listDeviceUnlockRequestsResponseSchema
} from "../schemas/list-device-unlock-requests.schema";

export const listDeviceUnlockRequestsContract = contract("device.list_unlock_requests")
  .get("/devices/unlock-requests")
  .version("v1")
  .status(200)
  .summary("List device unlock requests")
  .description("List device unlock requests (SUPER_ADMIN)")
  .protected("jwt")
  .query(listDeviceUnlockRequestsQuerySchema)
  .response(listDeviceUnlockRequestsResponseSchema)
  .build();
