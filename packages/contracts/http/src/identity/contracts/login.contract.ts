import { contract } from "@yasa/dsl-http";
import { loginSchema, loginResponseSchema } from "../../identity/schemas";

export const loginContract = contract("identity.login")
  .post("/auth/login")
  .version("v1")
  .status(200)
  .summary("Log in")
  .description(
    "Authenticates with email and password. Returns an access token and a refresh token on success."
  )
  .body(loginSchema)
  .response(loginResponseSchema)
  .build();
