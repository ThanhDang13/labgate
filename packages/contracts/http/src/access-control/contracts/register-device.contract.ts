import { contract } from "@yasa/dsl-http";
import { registerDeviceSchema, registerDeviceResponseSchema } from "../schemas/register-device.schema";

export const registerDeviceContract = contract("device.register")
  .post("/devices/register")
  .version("v1")
  .status(201)
  .summary("Register device")
  .description("Registers a device with proof-of-possession signature. Revokes any existing active device.")
  .protected("jwt")
  .body(registerDeviceSchema)
  .response(registerDeviceResponseSchema)
  .build();
