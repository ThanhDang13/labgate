import type { OnModuleInit } from "@nestjs/common";
import { Global, Inject, Module } from "@nestjs/common";
import { APP_GUARD, APP_INTERCEPTOR, DiscoveryModule, DiscoveryService } from "@nestjs/core";
import {
  policyRuntime,
  type Evaluator,
  type ResourceResolverBinding,
  type SubjectResolverBinding,
  type IdentitySources,
  type OriginKind,
  type Origins
} from "@yasa/dsl-policy";
import { AopModule } from "@toss/nestjs-aop";
import { ClsModule, ClsService } from "nestjs-cls";
import { AuthorizeAspect } from "./authorize.aspect";
import {
  POLICY_EVALUATOR_NOT_INITIALIZED,
  POLICY_ORIGIN_UNSUPPORTED,
  POLICY_RESOLVER_CONFIGURATION_INVALID
} from "./errors";
import { OriginGuard } from "./origin-guard";
import { NestPolicyContext } from "./policy-context";
import { EVALUATOR, POLICY_CONTEXT, POLICY_OPTIONS } from "./tokens";
import { SUPPORTED_ORIGINS } from "./supported-origins";
import { Scope } from "./scope";
import { ScopeAspect } from "./scope.aspect";

type PolicyResolver = {
  readonly kind: "subject" | "resource";
  readonly token: { readonly name: string };
  readonly resolve: (...args: never[]) => unknown;
};

const isPolicyResolver = (value: unknown): value is PolicyResolver =>
  typeof value === "object" &&
  value !== null &&
  "kind" in value &&
  (value.kind === "subject" || value.kind === "resource") &&
  "token" in value &&
  typeof value.token === "object" &&
  value.token !== null &&
  "name" in value.token &&
  typeof value.token.name === "string" &&
  "resolve" in value &&
  typeof value.resolve === "function";

export interface PolicyModuleOptions {
  readonly identity: IdentitySources;
}

class EvaluatorBootstrap implements OnModuleInit {
  constructor(
    @Inject(POLICY_OPTIONS) private readonly options: PolicyModuleOptions,
    @Inject(EVALUATOR) private readonly evaluator: { set: (e: Evaluator) => void },
    private readonly discoveryService: DiscoveryService
  ) {}

  async onModuleInit(): Promise<void> {
    // Discover all providers from all modules
    const providers = this.discoveryService.getProviders();
    const subjects: SubjectResolverBinding[] = [];
    const resources: ResourceResolverBinding[] = [];
    const seenTokens = new Set<string>();

    for (const wrapper of providers) {
      // Skip if not instantiated
      if (!wrapper.instance) {
        continue;
      }

      const instance = wrapper.instance;

      if (!isPolicyResolver(instance)) {
        continue;
      }

      const tokenName = instance.token.name;

      if (seenTokens.has(tokenName)) {
        throw POLICY_RESOLVER_CONFIGURATION_INVALID.create({
          issue: "duplicate_binding",
          name: tokenName
        });
      }
      seenTokens.add(tokenName);

      if (instance.kind === "subject") {
        subjects.push({ token: instance.token, resolve: instance.resolve } as never);
      } else {
        resources.push({ token: instance.token, resolve: instance.resolve } as never);
      }
    }

    const evaluator = policyRuntime().bindings({ subjects, resources }).build();
    this.evaluator.set(evaluator);
  }
}

class EvaluatorHolder {
  private evaluator?: Evaluator;

  set(evaluator: Evaluator): void {
    this.evaluator = evaluator;
  }

  get(): Evaluator {
    if (!this.evaluator) {
      throw POLICY_EVALUATOR_NOT_INITIALIZED.create({});
    }
    return this.evaluator;
  }

  evaluate: Evaluator["evaluate"] = (...args) => this.get().evaluate(...args);
  assert: Evaluator["assert"] = (...args) => this.get().assert(...args);
  validate: Evaluator["validate"] = (...args) => this.get().validate(...args);
}

@Global()
@Module({
  imports: [AopModule, DiscoveryModule, ClsModule],
  providers: [
    OriginGuard,
    { provide: APP_GUARD, useExisting: OriginGuard },
    AuthorizeAspect,
    ScopeAspect
  ]
})
export class PolicyModule {
  static forRoot(options: PolicyModuleOptions) {
    // Validate that all provided identity sources are supported by the adapter

    const providedKinds = Object.keys(options.identity);
    const unsupported = providedKinds.filter(
      (kind) => !SUPPORTED_ORIGINS.includes(kind as keyof Origins)
    );

    if (unsupported.length > 0) {
      throw POLICY_ORIGIN_UNSUPPORTED.create({
        unsupported,
        supported: [...SUPPORTED_ORIGINS]
      });
    }

    return {
      module: PolicyModule,
      providers: [
        { provide: POLICY_OPTIONS, useValue: options },
        { provide: EVALUATOR, useClass: EvaluatorHolder },
        {
          provide: POLICY_CONTEXT,
          useFactory: (cls: ClsService) => new NestPolicyContext(cls, options.identity),
          inject: [ClsService]
        },
        EvaluatorBootstrap
      ],
      exports: [EVALUATOR, POLICY_CONTEXT]
    };
  }
}
