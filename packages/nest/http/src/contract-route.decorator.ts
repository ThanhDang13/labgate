import type { AuthMethod, Contract } from "@yasa/dsl-http";
import { Get, Post, Put, Delete, Patch, applyDecorators, HttpCode } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type NestDecorator = MethodDecorator | ClassDecorator;
type NestMethodDecorator = (path?: string | string[]) => MethodDecorator;

export type ContractAuthDecorator = (auth: AuthMethod | undefined) => NestDecorator;

const METHOD_DECORATOR_MAP = {
  GET: Get,
  POST: Post,
  PUT: Put,
  DELETE: Delete,
  PATCH: Patch
} as const satisfies Record<HttpMethod, NestMethodDecorator>;

export function contractRoute(
  authDecorator: ContractAuthDecorator
): <T extends Contract["definition"]>(contract: Contract<T>) => MethodDecorator {
  return <T extends Contract["definition"]>(contract: Contract<T>) => {
    const decorators: NestDecorator[] = [
      METHOD_DECORATOR_MAP[contract.getMethod()](contract.getFullPath())
    ];
    const summary = contract.getSummary();
    const status = contract.getStatus();
    const description = contract.getDescription();

    if (summary || description) {
      decorators.push(ApiOperation({ summary, description }));
    }
    if (status) {
      decorators.push(HttpCode(status));
    }

    decorators.push(authDecorator(contract.getAuth()));
    return applyDecorators(...decorators);
  };
}

export type ContractRouteFactory = ReturnType<typeof contractRoute>;
