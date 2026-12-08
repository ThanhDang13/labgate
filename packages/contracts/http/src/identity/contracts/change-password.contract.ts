import { contract } from "@yasa/dsl-http";
import { changePasswordSchema, changePasswordResponseSchema } from "../schemas";

export const changePasswordContract = contract("identity.change_password")
  .patch("/users/:id/password")
  .version("v1")
  .status(200)
  .summary("Change user password")
  .description("Changes a user's password. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .body(changePasswordSchema)
  .response(changePasswordResponseSchema)
  .build();
