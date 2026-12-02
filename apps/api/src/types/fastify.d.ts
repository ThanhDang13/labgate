import "@yasa/nest-jwt";
import { JwtPayload } from "@yasa/nest-jwt";

declare module "fastify" {
  interface FastifyRequest {
    user?: JwtPayload;
  }
}

export {};
