import { error } from "@yasa/dsl-error";
import z from "zod";

export const ROUTE_CONFLICT = error()
  .code("http.route_conflict")
  .category("validation")
  .params(
    z.object({
      a: z.string(),
      b: z.string(),
      signature: z.string()
    })
  )
  .message(
    (params) =>
      `Route conflict: "${params.a}" and "${params.b}" both use signature "${params.signature}"`
  )
  .build();

export const INVALID_VERSION = error()
  .code("http.invalid_version")
  .category("validation")
  .params(
    z.object({
      version: z.string()
    })
  )
  .message(
    (params) =>
      `Invalid version "${params.version}". Expected "v" followed by a positive integer (e.g. "v1").`
  )
  .build();
