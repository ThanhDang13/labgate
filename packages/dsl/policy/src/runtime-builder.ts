import { POLICY_CONFIGURATION_INVALID, POLICY_DENIED, POLICY_RUNTIME_INVALID } from "./errors";
import type {
  Evaluator,
  EvaluatorBindings,
  ResourceResolverBinding,
  SubjectResolverBinding,
  ValidationIssue
} from "./contracts";
import type {
  AnyResourceResolverToken,
  AnySubjectResolverToken,
  CallContext,
  Decision,
  Identity,
  PayloadInput,
  Policy,
  RuleTree
} from "./types";

type RuleResult = {
  readonly allowed: boolean;
  readonly failedRules: readonly string[];
  readonly reasonCode?: RuleTree["reasonCode"];
};
type SubjectBindingMap = ReadonlyMap<AnySubjectResolverToken, SubjectResolverBinding>;
type ResourceBindingMap = ReadonlyMap<AnyResourceResolverToken, ResourceResolverBinding>;

const describeTree = (tree: RuleTree): string => {
  switch (tree.kind) {
    case "leaf":
      return tree.name;
    case "not":
      return `not(${describeTree(tree.child)})`;
    case "and":
    case "or":
      return `${tree.kind}(${tree.children.map(describeTree).join(", ")})`;
  }
};

const EMPTY_FAILED: readonly string[] = Object.freeze([]);
const ALLOWED_RESULT: RuleResult = Object.freeze({ allowed: true, failedRules: EMPTY_FAILED });

function evaluateTree(
  tree: RuleTree,
  subject: object,
  resource: object | undefined,
  context?: CallContext
): RuleResult {
  const result = evaluateCondition(tree, subject, resource, context);
  return !result.allowed && tree.reasonCode !== undefined
    ? { ...result, reasonCode: tree.reasonCode }
    : result;
}

function evaluateCondition(
  tree: RuleTree,
  subject: object,
  resource: object | undefined,
  context?: CallContext
): RuleResult {
  switch (tree.kind) {
    case "leaf": {
      return tree.check({ subject, resource, context })
        ? ALLOWED_RESULT
        : { allowed: false, failedRules: [tree.name] };
    }
    case "and": {
      let failed: string[] | null = null;
      let reasonCode: RuleResult["reasonCode"];
      for (let i = 0; i < tree.children.length; i++) {
        const res = evaluateTree(tree.children[i], subject, resource, context);
        if (!res.allowed) {
          if (failed === null) failed = [];
          reasonCode ??= res.reasonCode;
          for (let j = 0; j < res.failedRules.length; j++) {
            failed.push(res.failedRules[j]);
          }
        }
      }
      return failed === null ? ALLOWED_RESULT : { allowed: false, failedRules: failed, reasonCode };
    }
    case "or": {
      let failed: string[] | null = null;
      let reasonCode: RuleResult["reasonCode"];
      for (let i = 0; i < tree.children.length; i++) {
        const res = evaluateTree(tree.children[i], subject, resource, context);
        if (res.allowed) {
          return ALLOWED_RESULT;
        }
        if (failed === null) failed = [];
        // A branch-specific reason is not a reason for the whole OR unless
        // every branch reports the same code. Explicit group metadata can override it.
        reasonCode = i === 0 || reasonCode === res.reasonCode ? res.reasonCode : undefined;
        for (let j = 0; j < res.failedRules.length; j++) {
          failed.push(res.failedRules[j]);
        }
      }
      return { allowed: false, failedRules: failed ?? EMPTY_FAILED, reasonCode };
    }
    case "not": {
      const res = evaluateTree(tree.child, subject, resource, context);
      return res.allowed
        ? { allowed: false, failedRules: [`not(${describeTree(tree.child)})`] }
        : ALLOWED_RESULT;
    }
  }
}

const createBindingMap = <
  Token extends { readonly name: string },
  Binding extends { readonly token: Token }
>(
  bindings: readonly Binding[],
  map: Map<Token, Binding>
): void => {
  const names = new Map<string, Token>();

  for (const binding of bindings) {
    if (map.has(binding.token)) {
      throw POLICY_CONFIGURATION_INVALID.create({
        issue: "duplicate_binding",
        name: binding.token.name
      });
    }

    const existing = names.get(binding.token.name);
    if (existing !== undefined && existing !== binding.token) {
      throw POLICY_CONFIGURATION_INVALID.create({
        issue: "duplicate_token_name",
        name: binding.token.name
      });
    }

    map.set(binding.token, binding);
    names.set(binding.token.name, binding.token);
  }
};

const validationIssues = (
  policies: readonly Policy<unknown, never>[],
  subjects: SubjectBindingMap,
  resources: ResourceBindingMap
): readonly ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const selectedNames = new Map<string, object>();

  for (const policy of policies) {
    for (const token of policy.subjectResolvers) {
      const existing = selectedNames.get(token.name);
      if (existing !== undefined && existing !== token) {
        issues.push({ code: "duplicate_token_name", name: token.name });
      }
      selectedNames.set(token.name, token);

      if (!subjects.has(token)) {
        issues.push({ code: "missing_subject_resolver_binding", name: token.name });
      }
    }

    if (policy.resourceResolver !== undefined) {
      const existing = selectedNames.get(policy.resourceResolver.name);
      if (existing !== undefined && existing !== policy.resourceResolver) {
        issues.push({ code: "duplicate_token_name", name: policy.resourceResolver.name });
      }
      selectedNames.set(policy.resourceResolver.name, policy.resourceResolver);

      if (!resources.has(policy.resourceResolver)) {
        issues.push({
          code: "missing_resource_resolver_binding",
          name: policy.resourceResolver.name
        });
      }
    }
  }

  return issues;
};

interface RuntimeState {
  readonly bindings: EvaluatorBindings;
}

export class PolicyRuntimeBuilder {
  private constructor(private readonly state: RuntimeState) {}

  static create(): PolicyRuntimeBuilder {
    return new PolicyRuntimeBuilder({ bindings: {} });
  }

  bindings(bindings: EvaluatorBindings): PolicyRuntimeBuilder {
    return new PolicyRuntimeBuilder({ bindings });
  }

  build(): Evaluator {
    const subjects = new Map<AnySubjectResolverToken, SubjectResolverBinding>();
    const resources = new Map<AnyResourceResolverToken, ResourceResolverBinding>();
    createBindingMap(this.state.bindings.subjects ?? [], subjects);
    createBindingMap(this.state.bindings.resources ?? [], resources);

    const evaluate = async <Resource, PayloadNeed>(
      policy: Policy<Resource, PayloadNeed>,
      input: {
        readonly identity: Identity | undefined;
        readonly payload: PayloadInput<PayloadNeed>;
        readonly context?: CallContext;
      }
    ): Promise<Decision<Resource>> => {
      const identity = input.identity;
      const needsIdentity =
        policy.subjectResolvers.length > 0 || policy.resourceResolver !== undefined;
      if (needsIdentity && identity === undefined) {
        return { effect: "deny", reason: "unauthenticated", failedRules: [] };
      }

      const subjectTokens = policy.subjectResolvers;
      const subjectCount = subjectTokens.length;
      let subject: Record<string, unknown>;

      if (subjectCount === 0) {
        subject = {};
      } else if (subjectCount === 1) {
        const token = subjectTokens[0];
        const binding = subjects.get(token);
        if (binding === undefined) {
          throw POLICY_CONFIGURATION_INVALID.create({
            issue: "missing_subject_resolver_binding",
            name: token.name
          });
        }

        const resolved = await binding.resolve({ identity: identity! });
        if (resolved === null) {
          return { effect: "deny", reason: "subject_missing", failedRules: EMPTY_FAILED };
        }
        subject = resolved as Record<string, unknown>;
      } else {
        const resolutions = new Array<ReturnType<SubjectResolverBinding["resolve"]>>(subjectCount);
        for (let i = 0; i < subjectCount; i++) {
          const token = subjectTokens[i];
          const binding = subjects.get(token);
          if (binding === undefined) {
            throw POLICY_CONFIGURATION_INVALID.create({
              issue: "missing_subject_resolver_binding",
              name: token.name
            });
          }
          resolutions[i] = binding.resolve({ identity: identity! });
        }

        const resolvedSubjects = await Promise.all(resolutions);
        for (let i = 0; i < subjectCount; i++) {
          if (resolvedSubjects[i] === null) {
            return { effect: "deny", reason: "subject_missing", failedRules: EMPTY_FAILED };
          }
        }

        subject = {};
        for (let i = 0; i < subjectCount; i++) {
          const value = resolvedSubjects[i] as Record<string, unknown>;
          for (const key in value) {
            if (Object.hasOwn(value, key)) {
              if (Object.hasOwn(subject, key)) {
                throw POLICY_CONFIGURATION_INVALID.create({
                  issue: "duplicate_subject_key",
                  name: key
                });
              }
              subject[key] = value[key];
            }
          }
        }
      }

      let resource: Resource | undefined;
      if (policy.resourceResolver !== undefined) {
        const binding = resources.get(policy.resourceResolver);
        if (binding === undefined) {
          throw POLICY_CONFIGURATION_INVALID.create({
            issue: "missing_resource_resolver_binding",
            name: policy.resourceResolver.name
          });
        }

        const resolved = await binding.resolve({
          identity: identity!,
          payload: input.payload as never
        });
        if (resolved === null) {
          return { effect: "deny", reason: "resource_missing", failedRules: [] };
        }
        resource = resolved as Resource;
      }

      const result = evaluateTree(
        policy.rule,
        subject,
        resource as object | undefined,
        input.context
      );
      return result.allowed
        ? { effect: "allow", resource }
        : {
            effect: "deny",
            reason: "rule_failed",
            failedRules: result.failedRules,
            ...(result.reasonCode === undefined ? {} : { reasonCode: result.reasonCode })
          };
    };

    return {
      evaluate,
      assert: async <Resource, PayloadNeed>(
        policy: Policy<Resource, PayloadNeed>,
        input: {
          readonly identity: Identity | undefined;
          readonly payload: PayloadInput<PayloadNeed>;
          readonly context?: CallContext;
        }
      ) => {
        const decision = await evaluate(policy, input);
        if (decision.effect === "deny") {
          throw POLICY_DENIED.create({
            policyName: policy.name,
            reason: decision.reason,
            failedRules: [...decision.failedRules],
            ...(decision.reasonCode === undefined ? {} : { reasonCode: decision.reasonCode })
          });
        }
      },
      validate: (policies: readonly Policy<unknown, never>[]) =>
        validationIssues(policies, subjects, resources)
    } satisfies Evaluator;
  }
}

export function policyRuntime(): PolicyRuntimeBuilder {
  return PolicyRuntimeBuilder.create();
}
