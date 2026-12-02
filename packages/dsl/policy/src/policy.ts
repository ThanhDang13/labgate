import { assertName } from "@yasa/primitives";
import type { CompileError, Name } from "@yasa/primitives";
import { policyRegistry } from "./registry";
import type {
  AnyResourceResolverToken,
  AnySubjectResolverToken,
  Policy,
  ResourceValueOf,
  RuleNode,
  SubjectValueOf,
  PayloadOf
} from "./types";

type SubjectOwners = Readonly<Record<string, string>>;
type Keys<Value extends object> = Extract<keyof Value, string>;
type DuplicateKeys<Subject extends object, Added extends object> = Extract<keyof Subject, keyof Added> & string;
type OwnerName<Owners extends SubjectOwners, Key extends string> = Key extends keyof Owners ? Owners[Key] : "another resolver";
type DuplicateMessage<
  Name extends string,
  Subject extends object,
  Added extends object,
  Owners extends SubjectOwners
> = `Cannot add subject resolver "${Name}": key "${DuplicateKeys<Subject, Added>}" is already provided by "${OwnerName<
  Owners,
  DuplicateKeys<Subject, Added>
>}"`;
type AddOwners<Owners extends SubjectOwners, Value extends object, Name extends string> = Owners & {
  readonly [Key in Keys<Value>]: Name;
};
type Contains<Selected extends readonly AnySubjectResolverToken[], Token extends AnySubjectResolverToken> = Token extends Selected[number]
  ? true
  : false;
type SubjectGuard<
  Selected extends readonly AnySubjectResolverToken[],
  Subject extends object,
  Owners extends SubjectOwners,
  Token extends AnySubjectResolverToken
> = Contains<Selected, Token> extends true
  ? CompileError<`Cannot add subject resolver "${Token["name"]}": it is already selected`>
  : [DuplicateKeys<Subject, SubjectValueOf<Token>>] extends [never]
    ? unknown
    : CompileError<DuplicateMessage<Token["name"], Subject, SubjectValueOf<Token>, Owners>>;
type MeetsRequirement<Have, Need> = [Need] extends [never]
  ? true
  : [Have] extends [never]
    ? false
    : [Have] extends [Need]
      ? true
      : false;
type RuleGuard<HaveSubject extends object, HaveResource, NeedSubject, NeedResource> =
  MeetsRequirement<HaveSubject, NeedSubject> extends true
    ? MeetsRequirement<HaveResource, NeedResource> extends true
      ? unknown
      : CompileError<"Cannot add rule: policy resource does not satisfy the rule requirement">
    : CompileError<"Cannot add rule: policy subject does not satisfy the rule requirement">;

type PolicyState = {
  readonly name: Name;
  readonly subjectResolvers: readonly AnySubjectResolverToken[];
  readonly resourceResolver?: AnyResourceResolverToken;
  readonly rule?: RuleNode<object, object>;
};

class PolicyBuilder<
  Subject extends object = Record<never, never>,
  Resource = never,
  Payload = never,
  Selected extends readonly AnySubjectResolverToken[] = [],
  Owners extends SubjectOwners = Record<never, never>,
  HasRule extends boolean = false
> {
  private constructor(private readonly state: PolicyState) {}

  static create<PolicyName extends Name>(
    name: PolicyName
  ): PolicyBuilder<Record<never, never>, never, never, [], Record<never, never>, false> {
    return new PolicyBuilder({ name, subjectResolvers: [] });
  }

  subject<Token extends AnySubjectResolverToken>(
    this: SubjectGuard<Selected, Subject, Owners, Token> extends CompileError<string>
      ? SubjectGuard<Selected, Subject, Owners, Token>
      : PolicyBuilder<Subject, Resource, Payload, Selected, Owners, HasRule>,
    token: Token
  ): PolicyBuilder<
    Subject & SubjectValueOf<Token>,
    Resource,
    Payload,
    [...Selected, Token],
    AddOwners<Owners, SubjectValueOf<Token>, Token["name"]>,
    HasRule
  > {
    const self = this as unknown as PolicyBuilder<Subject, Resource, Payload, Selected, Owners, HasRule>;
    return new PolicyBuilder({
      ...self.state,
      subjectResolvers: [...self.state.subjectResolvers, token]
    });
  }

  resource<Token extends AnyResourceResolverToken>(
    this: [Resource] extends [never]
      ? PolicyBuilder<Subject, Resource, Payload, Selected, Owners, HasRule>
      : CompileError<"Cannot add resource resolver: a policy may select only one resource">,
    token: Token
  ): PolicyBuilder<Subject, ResourceValueOf<Token>, PayloadOf<Token>, Selected, Owners, HasRule> {
    const self = this as unknown as PolicyBuilder<Subject, Resource, Payload, Selected, Owners, HasRule>;
    return new PolicyBuilder({ ...self.state, resourceResolver: token });
  }

  rule<NeedSubject, NeedResource>(
    this: RuleGuard<Subject, Resource, NeedSubject, NeedResource> extends CompileError<string>
      ? RuleGuard<Subject, Resource, NeedSubject, NeedResource>
      : PolicyBuilder<Subject, Resource, Payload, Selected, Owners, false>,
    rule: RuleNode<NeedSubject, NeedResource>
  ): PolicyBuilder<Subject, Resource, Payload, Selected, Owners, true> {
    const self = this as unknown as PolicyBuilder<Subject, Resource, Payload, Selected, Owners, false>;
    return new PolicyBuilder({ ...self.state, rule: rule as unknown as RuleNode<object, object> });
  }

  build(
    this: HasRule extends true
      ? PolicyBuilder<Subject, Resource, Payload, Selected, Owners, HasRule>
      : CompileError<"Cannot call .build() - missing .rule()">
  ): Policy<Resource, Payload> {
    const self = this as unknown as PolicyBuilder<Subject, Resource, Payload, Selected, Owners, true>;
    const policy = Object.freeze({
      name: self.state.name,
      subjectResolvers: Object.freeze([...self.state.subjectResolvers]),
      ...(self.state.resourceResolver === undefined ? {} : { resourceResolver: self.state.resourceResolver }),
      rule: self.state.rule?.tree ?? (() => {
        throw new Error("Policy builder state is missing a rule");
      })()
    }) as Policy<Resource, Payload>;

    policyRegistry.register(policy.name, policy);
    return policy;
  }
}

export function policy<const PolicyName extends Name>(
  name: PolicyName
): PolicyBuilder<Record<never, never>, never, never, [], Record<never, never>, false> {
  assertName(name, (value) => `Invalid policy name "${value}": expected "domain.action" lowercase`);

  return PolicyBuilder.create(name);
}
