import "@yasa/nest-policy";
import type { JwtPayload } from "@yasa/nest-jwt";
import type { FastifyRequest } from "fastify";

declare module "@yasa/nest-policy" {
  interface Origins {
    readonly http: {
      readonly raw: FastifyRequest;
      readonly identity: JwtPayload;
    };
    readonly internal: {
      readonly raw: {};
      readonly identity: { type: "system" };
    };
  }
}

export {};
