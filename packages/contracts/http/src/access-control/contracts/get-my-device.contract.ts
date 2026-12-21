import { contract } from "@yasa/dsl-http";
import { getMyDeviceResponseSchema } from "../schemas/get-my-device.schema";

export const getMyDeviceContract = contract("device.get_my")
  .get("/me/device")
  .version("v1")
  .status(200)
  .summary("Get my active device")
  .description("Returns only the authenticated caller's active device and its SHA-256 public-key fingerprint.")
  .protected("jwt")
  .response(getMyDeviceResponseSchema)
  .build();
