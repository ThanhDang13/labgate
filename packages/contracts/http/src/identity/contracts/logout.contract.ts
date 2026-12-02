import { contract } from "@yasa/dsl-http";
import { logoutSchema, logoutResponseSchema } from "../schemas/logout.schema";

export const logoutContract = contract("identity.logout")
  .post("/auth/logout")
  .version("v1")
  .status(200)
  .body(logoutSchema)
  .response(logoutResponseSchema)
  .build();
