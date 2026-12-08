import { contract } from "@yasa/dsl-http";
import { createUserSchema, createUserResponseSchema } from "../schemas";

export const createUserContract = contract("identity.create_user")
  .post("/users")
  .version("v1")
  .status(201)
  .summary("Create user")
  .description("Creates a new user account. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .body(createUserSchema)
  .response(createUserResponseSchema)
  .build();
