import { contract } from "@yasa/dsl-http";
import { grantAccessRequestSchema, grantAccessResponseSchema } from "../schemas/grant-access.schema";

export const grantAccessContract = contract("device.grant_access")
  .post("/devices/access")
  .version("v1")
  .status(200)
  .summary("Grant room access via NFC authentication")
  .description("Verify device signature and grant access to a room if authorized")
  .protected("jwt")
  .body(grantAccessRequestSchema)
  .response(grantAccessResponseSchema)
  .build();
