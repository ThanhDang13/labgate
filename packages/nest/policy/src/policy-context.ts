import { Injectable } from "@nestjs/common";
import type {
  CallContext,
  Identity,
  IdentitySources,
  Origin,
  PolicyContext,
  RunAsBuilder
} from "@yasa/dsl-policy";
import { ClsService } from "nestjs-cls";
import { POLICY_CONTEXT_MISSING } from "./errors";

interface PolicyClsStore {
  readonly [key: symbol]: unknown;
  readonly origin?: Origin;
  identity?: Identity;
  callContext?: CallContext;
}

class NestRunAsBuilder implements RunAsBuilder {
  private callerName?: string;

  constructor(
    private readonly cls: ClsService<PolicyClsStore>,
    private readonly origin: Origin,
    private readonly policyContext: NestPolicyContext
  ) {}

  as(caller: string): this {
    this.callerName = caller;
    return this;
  }

  run<Output>(callback: () => Output | Promise<Output>): Output | Promise<Output> {
    return this.cls.run(() => {
      const currentContext = this.cls.get("callContext");
      // Use the policy context instance to extract identity from parent scope
      const currentIdentity = this.policyContext.getIdentity();

      const newContext: CallContext = {
        origin: this.origin.kind,
        caller: this.callerName,
        initiator: currentContext?.initiator ?? currentIdentity
      };

      this.cls.set("origin", this.origin);
      this.cls.set("identity", undefined);
      this.cls.set("callContext", newContext);

      return callback();
    });
  }
}

@Injectable()
export class NestPolicyContext implements PolicyContext {
  private readonly sources: IdentitySources;

  constructor(
    private readonly cls: ClsService<PolicyClsStore>,
    sources: IdentitySources
  ) {
    this.sources = sources;
  }

  getIdentity(): Identity | undefined {
    const identity = this.cls.get("identity");
    if (identity !== undefined) {
      return identity;
    }

    const origin = this.cls.get("origin");
    if (origin === undefined) {
      return undefined;
    }

    const source = this.sources[origin.kind];
    if (source === undefined) {
      return undefined;
    }

    const resolved = source.read(origin.raw as never);
    if (resolved !== undefined) {
      this.cls.set("identity", resolved as Identity);
    }

    return resolved as Identity | undefined;
  }

  getCallContext(): CallContext | undefined {
    const existing = this.cls.get("callContext");
    if (existing !== undefined) return existing;

    const origin = this.cls.get("origin");
    if (origin === undefined) return undefined;

    return { origin: origin.kind, caller: undefined, initiator: this.getIdentity() };
  }

  enterScope(scopeName: string): CallContext {
    const existingContext = this.cls.get("callContext");

    if (existingContext) {
      const newContext: CallContext = {
        origin: existingContext.origin,
        caller: scopeName,
        initiator: existingContext.initiator
      };
      this.cls.set("callContext", newContext);
      return newContext;
    }

    const origin = this.cls.get("origin");
    if (!origin) {
      throw POLICY_CONTEXT_MISSING.create({ scopeName });
    }

    const identity = this.getIdentity();
    const newContext: CallContext = {
      origin: origin.kind,
      caller: scopeName,
      initiator: identity
    };
    this.cls.set("callContext", newContext);
    return newContext;
  }

  exitScope(context: CallContext): void {
    this.cls.set("callContext", context);
  }

  runInScope<T>(scopeName: string, fn: () => T): T {
    const base = this.getCallContext();
    if (base === undefined) throw POLICY_CONTEXT_MISSING.create({ scopeName });
    return this.cls.run(() => {
      this.cls.set("callContext", { ...base, caller: scopeName });
      return fn();
    });
  }

  from(origin: Origin): RunAsBuilder {
    return new NestRunAsBuilder(this.cls, origin, this);
  }
}
