import { contract } from "@yasa/dsl-http";
import { listUsersQuerySchema, listUsersResponseSchema } from "../schemas";

export const listUsersContract = contract("identity.list_users")
  .get("/users")
  .version("v1")
  .status(200)
  .summary("List users")
  .description("Lists all users with optional filtering by role and active status. Only accessible by SUPER_ADMIN.")
  .protected("jwt")
  .query(listUsersQuerySchema)
  .response(listUsersResponseSchema)
  .build();
