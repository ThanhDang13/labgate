import { z } from "zod";
import { expectTypeOf } from "vitest";
import { log } from "./builder";

const schema = z.object({ valid: z.string() });

// a) nothing set
const none = log();
// @ts-expect-error missing .event() | .level() | .fields()
none.build();

// b) missing only event
const noEvent = log().level("info").fields(schema);
// @ts-expect-error missing .event()
noEvent.build();

// b) missing only level
const noLevel = log().event("test.missing").fields(schema);
// @ts-expect-error missing .level()
noLevel.build();

// b) missing only fields
const noFields = log().event("test.missing").level("info");
// @ts-expect-error missing .fields()
noFields.build();

// c) redact() before fields()
const beforeFields = log().event("test.invalid").level("info");
// @ts-expect-error redact before fields
beforeFields.redact("key");

// d) redact() with a key not in the schema
const withFields = log().event("test.invalid").level("info").fields(schema);
// @ts-expect-error key not in schema
withFields.redact("invalid");

// e) happy path
const def = log()
  .event("test.valid")
  .level("info")
  .fields(z.object({ userId: z.string(), count: z.number() }))
  .redact("userId")
  .build();

def.log({ userId: "123", count: 42 });
expectTypeOf(def.log).parameter(0).toEqualTypeOf<{ userId: string; count: number }>();
