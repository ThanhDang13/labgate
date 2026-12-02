import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import type { Origin } from "@yasa/dsl-policy";

interface PolicyClsStore {
  readonly [key: symbol]: unknown;
  origin?: Origin;
}

@Injectable()
export class OriginGuard implements CanActivate {
  constructor(private readonly cls: ClsService<PolicyClsStore>) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.cls.isActive() && context.getType() === "http") {
      this.cls.set("origin", {
        kind: "http",
        raw: context.switchToHttp().getRequest<unknown>()
      } as Origin);
    }

    return true;
  }
}
