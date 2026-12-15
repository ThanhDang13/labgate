import { contract } from "@yasa/dsl-http";
import { userIdParamsSchema, getUserResponseSchema } from "../schemas";

export const getUserContract = contract("identity.get_user")
  .get("/users/:id")
  .version("v1")
  .status(200)
  .summary("Get user by ID")
  .description("Retrieves a single user by ID. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .params(userIdParamsSchema)
  .response(getUserResponseSchema)
  .build();
