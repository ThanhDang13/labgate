import type { Identifier, Name } from "@yasa/primitives";

// Empty declaration-merging extension points are intentional.
// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type

// eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-empty-object-type
export interface Origins {}

export type OriginKind = keyof Origins & string;

export type RawOf<K extends OriginKind> = Origins[K] extends { raw: infer R } ? R : never;

export type IdentityShapeOf<K extends OriginKind> = Origins[K] extends { identity: infer I }
  ? I
  : never;

export type Identity = {
  [K in OriginKind]: IdentityShapeOf<K>;
}[OriginKind];

export interface CallContext {
  readonly origin: OriginKind;
  readonly caller?: string;
  readonly initiator?: Identity;
}

export type DenyReason = "unauthenticated" | "subject_missing" | "resource_missing" | "rule_failed";

export type Decision<Resource = never> =
  | { readonly effect: "allow"; readonly resource: Resource | undefined }
  | {
      readonly effect: "deny";
      readonly reason: DenyReason;
      readonly failedRules: readonly string[];
      readonly reasonCode?: Name;
    };

declare const subjectValue: unique symbol;
declare const resourceValue: unique symbol;
declare const resourcePayload: unique symbol;
declare const ruleNeed: unique symbol;

export interface SubjectResolverToken<
  Name extends Identifier = Identifier,
  out Value extends object = object
> {
  readonly kind: "subject";
  readonly name: Name;
  readonly [subjectValue]?: Value;
}

export interface ResourceResolverToken<
  Name extends Identifier = Identifier,
  out Resource extends object = object,
  in Payload = unknown
> {
  readonly kind: "resource";
  readonly name: Name;
  readonly [resourceValue]?: Resource;
  readonly [resourcePayload]?: (payload: Payload) => void;
}

export type AnySubjectResolverToken = SubjectResolverToken<Identifier, object>;
export type AnyResourceResolverToken = ResourceResolverToken<Identifier, object, never>;

export type SubjectValueOf<Token extends AnySubjectResolverToken> =
  Token extends SubjectResolverToken<Identifier, infer Value> ? Value : never;

export type ResourceValueOf<Token extends AnyResourceResolverToken> =
  Token extends ResourceResolverToken<Identifier, infer Resource, never> ? Resource : never;

export type PayloadOf<Token extends AnyResourceResolverToken> =
  Token extends ResourceResolverToken<Identifier, object, infer Payload> ? Payload : never;

export interface RuleInput<Subject, Resource> {
  readonly subject: Subject;
  readonly resource: Resource;
  readonly context?: CallContext;
}

export type RuleTree = { readonly reasonCode?: Name } & (
  | {
      readonly kind: "leaf";
      readonly name: Name;
      readonly check: (input: RuleInput<unknown, unknown>) => boolean;
    }
  | { readonly kind: "and" | "or"; readonly children: readonly RuleTree[] }
  | { readonly kind: "not"; readonly child: RuleTree }
);

export interface RuleNode<Subject = never, Resource = never> {
  readonly tree: RuleTree;
  readonly [ruleNeed]?: RuleInput<Subject, Resource>;
}

export type AnyRule = RuleNode<unknown, unknown>;

export interface Policy<out Resource = never, in PayloadNeed = never> {
  readonly name: Name;
  readonly subjectResolvers: readonly AnySubjectResolverToken[];
  readonly resourceResolver?: AnyResourceResolverToken;
  readonly rule: RuleTree;
  readonly payloadNeed?: (payload: PayloadNeed) => void;
}

export type AnyPolicy = Policy<never, never>;

export type PayloadInput<PayloadNeed> = [PayloadNeed] extends [never] ? unknown : PayloadNeed;

export type RuleSubjectOf<Rule extends AnyRule> =
  Rule extends RuleNode<infer Subject, infer _Resource> ? Subject : never;
export type RuleResourceOf<Rule extends AnyRule> =
  Rule extends RuleNode<infer _Subject, infer Resource> ? Resource : never;
