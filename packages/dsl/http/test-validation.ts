import { z } from "zod";
import { contract } from "./src/builder";

// Test case 1: params mismatch - path expects :userId but schema has :id
const mismatchParams = contract("test.mismatch")
  .get("/users/:userId")
  .version("v1")
  .status(200);

// This SHOULD error - params don't match path
const result1 = mismatchParams.params(z.object({ id: z.string() }));

// Test case 2: missing path param - path expects both :userId and :postId
const missingParam = contract("test.missing")
  .get("/users/:userId/posts/:postId")
  .version("v1")
  .status(200);

// This SHOULD error - missing postId in params
const result2 = missingParam.params(z.object({ userId: z.string() }));

// Test case 3: correct params - should NOT error
const correct = contract("test.correct")
  .get("/users/:userId")
  .version("v1")
  .status(200);

// This should work fine
const result3 = correct.params(z.object({ userId: z.string() }));

export type { result1, result2, result3 };
