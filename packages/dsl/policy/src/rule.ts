import { assertName } from "@yasa/primitives";
import type { Name } from "@yasa/primitives";
import type { RuleInput, RuleNode, RuleTree } from "./types";

class RuleBuilder<Subject = never, Resource = never> {
  constructor(private readonly name: Name) {}

  subject<NextSubject>(): RuleBuilder<NextSubject, Resource> {
    return new RuleBuilder<NextSubject, Resource>(this.name);
  }

  resource<NextResource>(): RuleBuilder<Subject, NextResource> {
    return new RuleBuilder<Subject, NextResource>(this.name);
  }

  check(check: (input: RuleInput<Subject, Resource>) => boolean): RuleNode<Subject, Resource> {
    const tree: RuleTree = Object.freeze({
      kind: "leaf" as const,
      name: this.name,
      // The evaluator restores the leaf's phantom input type before invoking it.
      check: check as unknown as (input: RuleInput<unknown, unknown>) => boolean
    });

    return Object.freeze({ tree });
  }
}

export function rule<const RuleName extends Name>(name: RuleName): RuleBuilder<never, never> {
  assertName(name, (value) => `Invalid rule name "${value}": expected "domain.action" lowercase`);

  return new RuleBuilder<never, never>(name);
}

/** Attach a diagnostic code to a whole condition without changing its decision. */
export function withReasonCode<Subject, Resource>(
  reasonCode: Name,
  node: RuleNode<Subject, Resource>
): RuleNode<Subject, Resource> {
  assertName(reasonCode, (value) => `Invalid denial reason code "${value}"`);
  return Object.freeze({ tree: Object.freeze({ ...node.tree, reasonCode }) });
}
