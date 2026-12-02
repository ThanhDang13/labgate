import { z } from "zod";
import type { ValidateParams } from "./src/path-validation";
import type { CompileError } from "@yasa/primitives";

// Simulate the ContractBuilder class structure with validation in return type
class TestBuilder<
  TPath extends string | undefined
> {
  constructor(private path: TPath) {}

  params<T extends z.ZodObject<any>>(
    schema: T
  ): ValidateParams<TPath & string, T> extends CompileError<string>
    ? ValidateParams<TPath & string, T>
    : TestBuilder<TPath> {
    return this as any;
  }
}

// Create instance and call params
const builder = new TestBuilder("/users/:userId" as const);
const bad = z.object({ id: z.string() });

// What error do we get here?
const result = builder.params(bad);

// Check result type
type ResultType = typeof result;

export type { ResultType };

