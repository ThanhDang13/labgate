import { error } from "@yasa/dsl-error";
import z, { ZodError } from "zod";

const issuesParams = z.object({
  issues: z.array(z.object({ path: z.string(), message: z.string(), code: z.string() }))
});

export function toIssues(value: ZodError) {
  return value.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
    code: issue.code
  }));
}

export const VALIDATION_FAILED = error()
  .code("validation.failed")
  .category("validation")
  .params(issuesParams)
  .message((p) => `Validation failed with ${p.issues.length} issue(s)`)
  .build();

export const UNKNOWN_VALIDATION_FAILED = error()
  .code("validation.unknown_failed")
  .category("validation")
  .message("Validation failed due to an unknown error")
  .build();

export const SERIALIZATION_FAILED = error()
  .code("serialization.failed")
  .category("internal")
  .params(issuesParams)
  .message((p) => `Serialization failed with ${p.issues.length} issue(s)`)
  .build();
