import "@yasa/nest-jwt";
import "@labgate/contracts-http";

import { Role, UserId$ } from "@labgate/shared";

declare module "@yasa/nest-jwt" {
  interface JwtPayload {
    id: UserId$;
    roles: Role[];
  }
}

export {};
