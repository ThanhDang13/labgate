import { contract } from "@yasa/dsl-http";
import { getCurrentUserResponseSchema } from "../../identity/schemas";

export const getCurrentUserContract = contract("identity.get_current_user")
  .get("/auth/me")
  .version("v1")
  .status(200)
  .summary("Get current user")
  .protected("jwt")
  .response(getCurrentUserResponseSchema)
  .build();
