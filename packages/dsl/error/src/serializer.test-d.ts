import { expectTypeOf } from "vitest";
import { serializer } from "./serializer";
import type { ErrorSerializer } from "./serializer";

const defaults = serializer()
  .includeParams(true)
  .includeStack(false)
  .build();

expectTypeOf(defaults).toMatchTypeOf<ErrorSerializer>();

const custom = serializer()
  .serialize((error, options) => ({
    code: "custom.error",
    category: "internal",
    message: String(error),
    ...(options.includeStack ? { stack: "custom" } : {})
  }))
  .build();

expectTypeOf(custom).toMatchTypeOf<ErrorSerializer>();

const policy = serializer()
  .message((error) => error.message)
  .params((error) => error.params)
  .build();

expectTypeOf(policy).toMatchTypeOf<ErrorSerializer>();
