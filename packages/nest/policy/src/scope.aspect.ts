import { Aspect, LazyDecorator, WrapParams } from "@toss/nestjs-aop";
import { ContextStore, SCOPE } from "./tokens";
import { Injectable } from "@nestjs/common";
import { ScopeMetadata } from "./scope";
import { type PolicyContext } from "@yasa/dsl-policy";
import { defaultScopeName } from "./scope-name";

@Aspect(SCOPE)
@Injectable()
export class ScopeAspect implements LazyDecorator<(...args: any[]) => any, ScopeMetadata> {
  constructor(@ContextStore() private readonly policyContext: PolicyContext) {}

  wrap({ instance, method, metadata }: WrapParams<(...args: any[]) => any, ScopeMetadata>) {
    return (...args: any[]) => {
      const scopeName = metadata.name ?? defaultScopeName(args[0], instance);
      return this.policyContext.runInScope(scopeName, () => method(...args));
    };
  }
}
