import { contract } from "@yasa/dsl-http";
import { userIdParamsSchema, deleteUserResponseSchema } from "../schemas";

export const deleteUserContract = contract("identity.delete_user")
  .delete("/users/:id")
  .version("v1")
  .status(200)
  .summary("Delete user")
  .description("Deletes a user account. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .params(userIdParamsSchema)
  .response(deleteUserResponseSchema)
  .build();
