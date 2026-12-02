import type {
  AnyResourceResolverToken,
  AnySubjectResolverToken,
  CallContext,
  Decision,
  Identity,
  IdentityShapeOf,
  OriginKind,
  Origins,
  PayloadInput,
  PayloadOf,
  Policy,
  RawOf,
  ResourceValueOf,
  SubjectValueOf
} from "./types";

export type SubjectResolverFn<Token extends AnySubjectResolverToken> = (input: {
  readonly identity: Identity;
}) => Promise<SubjectValueOf<Token> | null>;

export type ResourceResolverFn<Token extends AnyResourceResolverToken> = (input: {
  readonly identity: Identity;
  readonly payload: PayloadOf<Token>;
}) => Promise<ResourceValueOf<Token> | null>;

export interface SubjectResolverBinding<
  Token extends AnySubjectResolverToken = AnySubjectResolverToken
> {
  readonly token: Token;
  readonly resolve: SubjectResolverFn<Token>;
}

export interface ResourceResolverBinding<
  Token extends AnyResourceResolverToken = AnyResourceResolverToken
> {
  readonly token: Token;
  readonly resolve: ResourceResolverFn<Token>;
}

export function bindSubjectResolver<Token extends AnySubjectResolverToken>(resolver: {
  readonly token: Token;
  readonly resolve: SubjectResolverFn<Token>;
}): SubjectResolverBinding<Token>;
export function bindSubjectResolver<Token extends AnySubjectResolverToken>(
  token: Token,
  resolve: SubjectResolverFn<Token>
): SubjectResolverBinding<Token>;
export function bindSubjectResolver<Token extends AnySubjectResolverToken>(
  tokenOrResolver: Token | { readonly token: Token; readonly resolve: SubjectResolverFn<Token> },
  resolve?: SubjectResolverFn<Token>
): SubjectResolverBinding<Token> {
  if (typeof tokenOrResolver === "object" && "token" in tokenOrResolver) {
    return { token: tokenOrResolver.token, resolve: tokenOrResolver.resolve };
  }
  return { token: tokenOrResolver, resolve: resolve! };
}

export function bindResourceResolver<Token extends AnyResourceResolverToken>(resolver: {
  readonly token: Token;
  readonly resolve: ResourceResolverFn<Token>;
}): ResourceResolverBinding<Token>;
export function bindResourceResolver<Token extends AnyResourceResolverToken>(
  token: Token,
  resolve: ResourceResolverFn<Token>
): ResourceResolverBinding<Token>;
export function bindResourceResolver<Token extends AnyResourceResolverToken>(
  tokenOrResolver: Token | { readonly token: Token; readonly resolve: ResourceResolverFn<Token> },
  resolve?: ResourceResolverFn<Token>
): ResourceResolverBinding<Token> {
  if (typeof tokenOrResolver === "object" && "token" in tokenOrResolver) {
    return { token: tokenOrResolver.token, resolve: tokenOrResolver.resolve };
  }
  return { token: tokenOrResolver, resolve: resolve! };
}

export interface IdentitySource<
  Kind extends OriginKind = OriginKind,
  Raw = RawOf<Kind>,
  Shape = IdentityShapeOf<Kind>
> {
  readonly kind: Kind;
  readonly read: (raw: Raw) => Shape | undefined;
}

export type Origin = {
  [Kind in keyof Origins]: { readonly kind: Kind; readonly raw: RawOf<Kind> };
}[keyof Origins];

export type IdentitySources = {
  [Kind in OriginKind]: IdentitySource<Kind, RawOf<Kind>, IdentityShapeOf<Kind>>;
};

export interface ValidationIssue {
  readonly code:
    | "duplicate_binding"
    | "duplicate_token_name"
    | "missing_subject_resolver_binding"
    | "missing_resource_resolver_binding"
    | "duplicate_subject_key";
  readonly name?: string;
}

export interface Evaluator {
  readonly evaluate: <Resource, PayloadNeed>(
    policy: Policy<Resource, PayloadNeed>,
    input: {
      readonly identity: Identity | undefined;
      readonly payload: PayloadInput<PayloadNeed>;
      readonly context?: CallContext;
    }
  ) => Promise<Decision<Resource>>;
  readonly assert: <Resource, PayloadNeed>(
    policy: Policy<Resource, PayloadNeed>,
    input: {
      readonly identity: Identity | undefined;
      readonly payload: PayloadInput<PayloadNeed>;
      readonly context?: CallContext;
    }
  ) => Promise<void>;
  readonly validate: (policies: readonly Policy<unknown, never>[]) => readonly ValidationIssue[];
}

export interface EvaluatorBindings {
  readonly subjects?: readonly SubjectResolverBinding[];
  readonly resources?: readonly ResourceResolverBinding[];
}

export interface RunAsBuilder {
  as(caller: string): this;
  run<Output>(callback: () => Output | Promise<Output>): Output | Promise<Output>;
}

export interface PolicyContext {
  getIdentity(): Identity | undefined;
  getCallContext(): CallContext | undefined;
  runInScope<T>(scopeName: string, fn: () => T): T;
  enterScope(scopeName: string): CallContext;
  exitScope(context: CallContext): void;
  from(origin: Origin): RunAsBuilder;
}
