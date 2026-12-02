import { z } from "zod";
import { expectTypeOf } from "vitest";
import { error } from "./builder";

// a) nothing set
const none = error();
// @ts-expect-error missing .code() | .category() | .message()
none.build();

// b) missing only code
const noCode = error().category("internal").message("Test error");
// @ts-expect-error missing .code()
noCode.build();

// b) missing only category
const noCategory = error().code("test.missing").message("Test error");
// @ts-expect-error missing .category()
noCategory.build();

// b) missing only message
const noMessage = error().code("test.missing").category("internal");
// @ts-expect-error missing .message()
noMessage.build();

// e) happy path with params
const withParams = error()
  .code("test.valid")
  .category("validation")
  .params(z.object({ field: z.string(), value: z.unknown() }))
  .message((p) => `Invalid field: ${p.field}`)
  .build();

withParams.create({ field: "email", value: "invalid" });

// e) happy path without params
const simple = error()
  .code("simple.error")
  .category("internal")
  .message("Something went wrong")
  .build();

simple.create();
