import { config, env, InferConfig } from "@yasa/dsl-config";

export const jwtConfig = config("jwt.main")
  .field("secret", env("JWT_SECRET").string().default("dev").secret())
  .field("expiresIn", env("JWT_EXPIRES_IN").string().default("15m"));

export type JwtConfig = InferConfig<typeof jwtConfig>;
