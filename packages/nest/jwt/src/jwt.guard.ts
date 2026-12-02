import { CanActivate, ExecutionContext, Inject, Injectable } from "@nestjs/common";
import { TokenService, type JwtPayload } from "./token-service.port";
import { USER_MISSING } from "./errors";

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(@TokenService private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw USER_MISSING.create();
    }

    const token = authHeader.slice(7);
    if (!token) {
      throw USER_MISSING.create();
    }

    try {
      req.user = await this.tokenService.verify<JwtPayload>(token);
      return true;
    } catch {
      throw USER_MISSING.create();
    }
  }
}
