import { z } from "zod";
import type { ValidateParams } from "./src/path-validation";

// Test 1: Direct use of ValidateParams as parameter type
function directTest<T extends z.ZodObject<any>>(
  schema: ValidateParams<"/users/:userId", T>
): void {}

// Test 2: Through an alias
type MyAlias<T extends z.ZodObject<any>> = ValidateParams<"/users/:userId", T>;

function aliasTest<T extends z.ZodObject<any>>(
  schema: MyAlias<T>
): void {}

// Test schemas
const good = z.object({ userId: z.string() });
const bad = z.object({ id: z.string() });

// What errors do we get?
directTest(good); // should work
directTest(bad);  // should error - what's the message?

aliasTest(good);  // should work
aliasTest(bad);   // should error - what's the message?

export {};
