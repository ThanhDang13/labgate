import { contract } from "@yasa/dsl-http";
import { refreshSchema, refreshResponseSchema } from "../schemas/refresh.schema";

export const refreshContract = contract("identity.refresh")
  .post("/auth/refresh")
  .version("v1")
  .status(200)
  .body(refreshSchema)
  .response(refreshResponseSchema)
  .build();
