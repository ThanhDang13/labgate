import type { RuleNode, RuleTree } from "./types";

type AnyRuleNode = RuleNode<unknown, unknown>;
type NonEmptyRules = readonly [AnyRuleNode, ...AnyRuleNode[]];
type UnionToIntersection<Union> = (
  Union extends unknown ? (value: Union) => void : never
) extends (value: infer Intersection) => void
  ? Intersection
  : never;

type ExtractSubject<Rules extends readonly AnyRuleNode[]> =
  Rules[number] extends RuleNode<infer Subject, infer _Resource> ? Subject : never;

type ExtractResource<Rules extends readonly AnyRuleNode[]> =
  Rules[number] extends RuleNode<infer _Subject, infer Resource> ? Resource : never;

type SubjectOf<Rules extends readonly AnyRuleNode[]> =
  [ExtractSubject<Rules>] extends [never]
    ? never
    : UnionToIntersection<ExtractSubject<Rules>>;

type ResourceOf<Rules extends readonly AnyRuleNode[]> =
  [ExtractResource<Rules>] extends [never]
    ? never
    : UnionToIntersection<ExtractResource<Rules>>;

const freezeChildren = (rules: readonly AnyRuleNode[]): readonly RuleTree[] => Object.freeze(rules.map((rule) => rule.tree));

export function and<const Rules extends NonEmptyRules>(...rules: Rules): RuleNode<SubjectOf<Rules>, ResourceOf<Rules>> {
  return Object.freeze({ tree: Object.freeze({ kind: "and" as const, children: freezeChildren(rules) }) });
}

export function or<const Rules extends NonEmptyRules>(...rules: Rules): RuleNode<SubjectOf<Rules>, ResourceOf<Rules>> {
  return Object.freeze({ tree: Object.freeze({ kind: "or" as const, children: freezeChildren(rules) }) });
}

export function not<Subject, Resource>(rule: RuleNode<Subject, Resource>): RuleNode<Subject, Resource> {
  return Object.freeze({ tree: Object.freeze({ kind: "not" as const, child: rule.tree }) });
}
