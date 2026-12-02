import { z } from "zod";
import type { InferParams } from "./src/types";

// Test what InferParams returns for different inputs
const schema = z.object({ userId: z.string() });

// Direct ContractDefinition type
type TestDef = {
  params?: typeof schema;
};

// What does InferParams see?
type Test1 = InferParams<{ definition: TestDef }>;

// Full contract definition
type FullDef = {
  method: "GET";
  path: "/users/:userId";
  params?: z.ZodObject<{ userId: z.ZodString }, "strip">;
};

type Test2 = InferParams<{ definition: FullDef }>;

export type { Test1, Test2 };
