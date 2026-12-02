import { z } from "zod";
import { contract } from "./src/builder";
import type { Contract, ContractDefinition } from "./src/types";

// Simple test
const testContract = contract("test.simple")
  .get("/users/:userId")
  .version("v1")
  .status(200)
  .params(z.object({ userId: z.string() }))
  .build();

// Debug: What type does testContract have?
type TestType = typeof testContract;

// Debug: What's in the definition?
type TestDef = TestType["definition"];

// Expected: ContractDefinition<"GET", "/users/:userId", "v1", 200, undefined, never, never, z.ZodObject<...>, never>
// Actual: Let's see...

export type { TestType, TestDef };
