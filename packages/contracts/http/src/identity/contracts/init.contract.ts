import { contract } from "@yasa/dsl-http";
import { initSuperadminSchema, initSuperadminResponseSchema } from "../schemas/init.schema";

export const initSuperadminContract = contract("identity.init")
  .post("/auth/init")
  .version("v1")
  .status(201)
  .body(initSuperadminSchema)
  .response(initSuperadminResponseSchema)
  .build();
