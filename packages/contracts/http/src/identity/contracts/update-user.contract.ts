import { contract } from "@yasa/dsl-http";
import { userIdParamsSchema, updateUserSchema, updateUserResponseSchema } from "../schemas";

export const updateUserContract = contract("identity.update_user")
  .patch("/users/:id")
  .version("v1")
  .status(200)
  .summary("Update user")
  .description("Updates user profile information. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .params(userIdParamsSchema)
  .body(updateUserSchema)
  .response(updateUserResponseSchema)
  .build();
