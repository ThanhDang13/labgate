import { error } from "@yasa/dsl-error";
import z from "zod";

export const POLICY_EVALUATOR_NOT_INITIALIZED = error()
  .code("policy.evaluator_not_initialized")
  .category("internal")
  .params(z.object({}))
  .message(() => "Evaluator not initialized. This should not happen after bootstrap.")
  .build();

export const POLICY_RESOLVER_CONFIGURATION_INVALID = error()
  .code("policy.resolver_configuration_invalid")
  .category("internal")
  .params(
    z.object({
      issue: z.enum(["duplicate_binding", "duplicate_token_name", "missing_resolver_provider"]),
      name: z.string()
    })
  )
  .message((p) => {
    switch (p.issue) {
      case "duplicate_binding":
        return `Duplicate policy resolver binding for token: ${p.name}`;
      case "duplicate_token_name":
        return `Duplicate policy token name: ${p.name}`;
      case "missing_resolver_provider":
        return `Policy resolver not found in module providers: ${p.name}`;
    }
  })
  .build();

export const POLICY_ORIGIN_UNSUPPORTED = error()
  .code("policy.origin_unsupported")
  .category("internal")
  .params(
    z.object({
      unsupported: z.array(z.string()).min(1),
      supported: z.array(z.string())
    })
  )
  .message(
    (p) =>
      `Unsupported origin kinds: ${p.unsupported.join(", ")}. ` +
      `Adapter supports: ${p.supported.length > 0 ? p.supported.join(", ") : "(none)"}`
  )
  .build();

export const POLICY_CONTEXT_MISSING = error()
  .code("policy.context_missing")
  .category("internal")
  .params(z.object({ scopeName: z.string() }))
  .message(
    (p) =>
      `Cannot enter scope '${p.scopeName}' without origin. ` +
      `Ensure OriginGuard has set the origin or use policyContext.from(origin).as(name).run() to establish context.`
  )
  .build();

export const POLICY_SCOPE_CONFIGURATION_INVALID = error()
  .code("policy.scope_configuration_invalid")
  .category("internal")
  .params(
    z.discriminatedUnion("issue", [
      z.object({
        issue: z.literal("conflicting_decorators"),
        target: z.string(),
        applied: z.enum(["authorize", "scope"]),
        existing: z.enum(["authorize", "scope"])
      }),
      z.object({
        issue: z.literal("empty_name"),
        decorator: z.enum(["authorize", "scope"])
      })
    ])
  )
  .message((p) => {
    switch (p.issue) {
      case "conflicting_decorators":
        return `@${p.applied} cannot be combined with @${p.existing} on ${p.target}`;
      case "empty_name":
        return `@${p.decorator} scope name must be non-empty, or omitted to use the default`;
    }
  })
  .build();
