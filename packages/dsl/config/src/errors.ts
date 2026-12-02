import { error } from "@yasa/dsl-error";
import { isSensitiveKey, REDACTED_TEXT } from "@yasa/primitives";
import { z } from "zod";

export const CONFIG_VALIDATION_FAILED = error()
  .code("config.validation_failed")
  .category("validation")
  .params(
    z.object({
      namespace: z.string(),
      issues: z.array(
        z.object({
          key: z.string(),
          envVar: z.string().optional(),
          reason: z.string(),
          received: z.unknown().optional()
        })
      )
    })
  )
  .message(
    (p) => `Configuration validation failed for ${p.namespace} with ${p.issues.length} error(s)`
  )
  .expected()
  .build();

export const CONFIG_DERIVE_FAILED = error()
  .code("config.derive_failed")
  .category("internal")
  .params(
    z.object({
      namespace: z.string(),
      key: z.string(),
      cause: z.unknown()
    })
  )
  .message((p) => `Derived field "${p.key}" failed for ${p.namespace}`)
  .build();

export const CONFIG_NOT_LOADED = error()
  .code("config.not_loaded")
  .category("internal")
  .params(
    z.object({
      namespace: z.string()
    })
  )
  .message((p) => `Config "${p.namespace}" has not been loaded yet`)
  .expected()
  .build();

export const CONFIG_DUPLICATE_NAME = error()
  .code("config.duplicate_name")
  .category("internal")
  .params(
    z.object({
      name: z.string()
    })
  )
  .message((p) => `Config with name "${p.name}" is already defined`)
  .build();

export const CONFIG_DUPLICATE_KEY = error()
  .code("config.duplicate_key")
  .category("internal")
  .params(
    z.object({
      namespace: z.string(),
      key: z.string()
    })
  )
  .message((p) => `Config field or derive key "${p.key}" is already defined for ${p.namespace}`)
  .build();

export const CONFIG_INVALID_NUMBER = error()
  .code("config.invalid_number")
  .category("validation")
  .params(
    z.object({
      envVar: z.string(),
      value: z.string(),
      isSecret: z.boolean().optional()
    })
  )
  .message((p) => {
    const displayValue = p.isSecret || isSensitiveKey(p.envVar) ? REDACTED_TEXT : `"${p.value}"`;
    return `Expected number for ${p.envVar}, received ${displayValue}`;
  })
  .expected()
  .build();
