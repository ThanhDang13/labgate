import { error } from "@yasa/dsl-error";
import { z } from "zod";
import type { DenyReason } from "./types";

const denyReasonSchema = z.enum([
  "unauthenticated",
  "subject_missing",
  "resource_missing",
  "rule_failed"
] satisfies readonly DenyReason[]);

export const POLICY_DENIED = error()
  .code("policy.denied")
  .category("forbidden")
  .params(
    z.object({
      policyName: z.string(),
      reason: denyReasonSchema,
      failedRules: z.array(z.string()),
      reasonCode: z.string().optional()
    })
  )
  .message((p) => `Policy authorization denied: ${p.policyName}`)
  .expected()
  .build();

export const POLICY_CONFIGURATION_INVALID = error()
  .code("policy.configuration_invalid")
  .category("internal")
  .params(
    z.object({
      issue: z.enum([
        "duplicate_binding",
        "duplicate_token_name",
        "missing_subject_resolver_binding",
        "missing_resource_resolver_binding",
        "duplicate_subject_key"
      ]),
      name: z.string().optional()
    })
  )
  .message(
    (p) =>
      `Policy authorization configuration is invalid: ${p.issue}${p.name ? ` (${p.name})` : ""}`
  )
  .build();

export const POLICY_RUNTIME_INVALID = error()
  .code("policy.runtime_invalid")
  .category("internal")
  .params(z.object({ issue: z.literal("unknown_rule_tree_node") }))
  .message(() => "Policy runtime encountered an unknown rule tree node")
  .build();
