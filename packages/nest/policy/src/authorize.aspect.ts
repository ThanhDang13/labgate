import { Inject, Injectable } from "@nestjs/common";
import { Aspect } from "@toss/nestjs-aop";
import type { LazyDecorator, WrapParams } from "@toss/nestjs-aop";
import type { CallContext, Evaluator, PolicyContext } from "@yasa/dsl-policy";
import type { AuthorizeMetadata, PolicyPayload } from "./authorize";
import { AUTHORIZE, EVALUATOR, POLICY_CONTEXT } from "./tokens";
import { defaultScopeName } from "./scope-name";

@Aspect(AUTHORIZE)
@Injectable()
export class AuthorizeAspect implements LazyDecorator<
  (request: PolicyPayload<unknown>, ...rest: unknown[]) => Promise<unknown>,
  AuthorizeMetadata
> {
  constructor(
    @Inject(EVALUATOR) private readonly evaluator: Evaluator,
    @Inject(POLICY_CONTEXT) private readonly policyContext: PolicyContext
  ) {}

  wrap({
    instance,
    method,
    metadata
  }: WrapParams<
    (request: PolicyPayload<unknown>, ...rest: unknown[]) => Promise<unknown>,
    AuthorizeMetadata
  >) {
    return async (request: PolicyPayload<unknown>, ...rest: unknown[]): Promise<unknown> => {
      // Keep existing context - don't change caller yet
      const currentContext = this.policyContext.getCallContext();

      await this.evaluator.assert(metadata.policy, {
        identity: this.policyContext.getIdentity(),
        payload: request.payload,
        context: currentContext
      });

      const scopeName = metadata.scope ?? defaultScopeName(request, instance);

      return this.policyContext.runInScope(scopeName, () => method(request, ...rest));
    };
  }
}
