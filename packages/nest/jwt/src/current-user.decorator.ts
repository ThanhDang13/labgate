import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { JwtPayload } from "./token-service.port";
import { MISSING_AUTHENTICATED_USER } from "./errors";

export interface JwtRequestContext {
  user?: JwtPayload;
}

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): JwtPayload => {
  const req = ctx.switchToHttp().getRequest<JwtRequestContext>();
  if (!req.user) {
    throw MISSING_AUTHENTICATED_USER.create();
  }
  return req.user;
});
