import { IDENTIFIER_PATTERN } from "@yasa/primitives";
import type { Identifier } from "@yasa/primitives";
import type { CompileError } from "@yasa/primitives";
import type {
  Identity,
  ResourceResolverToken,
  SubjectResolverToken
} from "./types";

export type ResolveOf<Token> = Token extends SubjectResolverToken<infer _Name, infer Value>
  ? (input: { readonly identity: Identity }) => Promise<Value | null>
  : Token extends ResourceResolverToken<infer _Name, infer Resource, infer Payload>
    ? (input: { readonly identity: Identity; readonly payload: Payload }) => Promise<Resource | null>
    : never;

export type SubjectResolverImplementation<Token extends { readonly kind: "subject"; readonly name: string }> = {
  readonly token: Token;
  readonly kind: "subject";
  readonly name: Token["name"];
  readonly resolve: ResolveOf<Token>;
};

export type ResourceResolverImplementation<Token extends { readonly kind: "resource"; readonly name: string }> = {
  readonly token: Token;
  readonly kind: "resource";
  readonly name: Token["name"];
  readonly resolve: ResolveOf<Token>;
};

export type AbstractConstructor<Instance> = abstract new () => Instance;

const subjectImplementation = <Token extends SubjectResolverToken>(
  token: Token
): AbstractConstructor<SubjectResolverImplementation<Token>> => {
  abstract class SubjectResolverImplementationBase {
    readonly token = token;
    readonly kind = "subject" as const;
    readonly name = token.name;

    abstract readonly resolve: ResolveOf<Token>;
  }

  return SubjectResolverImplementationBase as unknown as AbstractConstructor<
    SubjectResolverImplementation<Token>
  >;
};

const resourceImplementation = <Token extends { readonly kind: "resource"; readonly name: Identifier }>(
  token: Token
): AbstractConstructor<ResourceResolverImplementation<Token>> => {
  abstract class ResourceResolverImplementationBase {
    readonly token = token;
    readonly kind = "resource" as const;
    readonly name = token.name;

    abstract readonly resolve: ResolveOf<Token>;
  }

  return ResourceResolverImplementationBase as unknown as AbstractConstructor<
    ResourceResolverImplementation<Token>
  >;
};

type ValidResolverName<Value extends string> = string extends Value
  ? Value
  : Value extends `${string}.${string}`
    ? CompileError<`Invalid resolver name "${Value}": identifiers cannot contain "."`>
    : Value extends Lowercase<Value>
      ? Value
      : CompileError<`Invalid resolver name "${Value}": identifiers must be lowercase`>;
type NonEmpty<Value extends object, Result> = keyof Value extends never
  ? CompileError<"Resolver values must declare at least one field">
  : Result;
type EmptySubjectGuard<Value extends object> = keyof Value extends never
  ? [CompileError<"Subject resolver values must declare at least one field">]
  : [];
type EmptyResourceGuard<Value extends object> = keyof Value extends never
  ? [CompileError<"Resource resolver values must declare at least one field">]
  : [];

type SubjectResolverDeclaration<Name extends Identifier, Value extends object> = SubjectResolverToken<Name, Value> & {
  readonly implement: () => AbstractConstructor<SubjectResolverImplementation<SubjectResolverToken<Name, Value>>>;
};

type ResourceResolverDeclaration<Name extends Identifier, Resource extends object, Payload> = ResourceResolverToken<
  Name,
  Resource,
  Payload
> & {
  readonly payload: <NextPayload>() => ResourceResolverDeclaration<Name, Resource, NextPayload>;
  readonly implement: () => AbstractConstructor<
    ResourceResolverImplementation<ResourceResolverToken<Name, Resource, Payload>>
  >;
};

const createResourceDeclaration = <Name extends Identifier, Resource extends object, Payload>(
  name: Name
): ResourceResolverDeclaration<Name, Resource, Payload> => {
  const declaration = {
    kind: "resource" as const,
    name
  } as ResourceResolverDeclaration<Name, Resource, Payload>;

  Object.defineProperties(declaration, {
    payload: {
      value: <NextPayload>() => createResourceDeclaration<Name, Resource, NextPayload>(name)
    },
    implement: {
      value: () => resourceImplementation(declaration)
    }
  });

  return Object.freeze(declaration);
};

class ResolverBuilder<TokenName extends Identifier> {
  constructor(private readonly name: TokenName) {}

  subject<Value extends object>(
    ...guard: EmptySubjectGuard<Value>
  ): NonEmpty<Value, SubjectResolverDeclaration<TokenName, Value>> {
    void guard;
    let declaration: SubjectResolverDeclaration<TokenName, Value>;
    declaration = {
      kind: "subject" as const,
      name: this.name,
      implement: () => subjectImplementation(declaration)
    } as SubjectResolverDeclaration<TokenName, Value>;

    return Object.freeze(declaration) as NonEmpty<Value, SubjectResolverDeclaration<TokenName, Value>>;
  }

  resource<Resource extends object>(
    ...guard: EmptyResourceGuard<Resource>
  ): NonEmpty<Resource, ResourceResolverDeclaration<TokenName, Resource, never>> {
    void guard;
    return createResourceDeclaration<TokenName, Resource, never>(this.name) as NonEmpty<
      Resource,
      ResourceResolverDeclaration<TokenName, Resource, never>
    >;
  }
}

export function resolver<const TokenName extends string>(
  name: TokenName & ValidResolverName<TokenName>
): ResolverBuilder<TokenName & Identifier> {
  if (!IDENTIFIER_PATTERN.test(name)) {
    throw new Error(`Invalid resolver name "${name}": expected lowercase identifier`);
  }

  return new ResolverBuilder(name as TokenName & Identifier);
}
