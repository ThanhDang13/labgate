import { SetMetadata } from "@nestjs/common";
import { createDecorator } from "@toss/nestjs-aop";
import type { PayloadInput, Policy } from "@yasa/dsl-policy";
import { AUTHORIZE, POLICY_MARKER } from "./tokens";
import { claimMethod } from "./marker";

export interface AuthorizeMetadata {
  readonly policy: Policy<unknown, never>;
  readonly scope?: string;
}

export interface AuthorizeOptions {
  readonly scope?: string;
}

export function Authorize<Input extends { readonly payload: unknown }>(
  policy: Policy<unknown, never> | Policy<unknown, Input["payload"]>,
  options: AuthorizeOptions = {}
) {
  return function <T extends (request: Input, ...args: any[]) => Promise<any>>(
    target: any,
    propertyKey: string,
    descriptor: TypedPropertyDescriptor<T>
  ): TypedPropertyDescriptor<T> {
    claimMethod("authorize", target, propertyKey, descriptor);
    createDecorator(AUTHORIZE, {
      policy: policy as unknown as Policy<unknown, never>,
      scope: options.scope
    } satisfies AuthorizeMetadata)(target, propertyKey, descriptor);
    return descriptor;
  };
}

export interface PolicyPayload<Payload> {
  readonly payload: PayloadInput<Payload>;
}
