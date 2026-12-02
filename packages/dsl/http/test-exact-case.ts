import { z } from "zod";
import { contract } from "./src/builder";

// Replicate the exact test case
const mismatchParams = contract("test.mismatch").get("/users/:userId").version("v1").status(200);

// Check the type of mismatchParams
type MismatchType = typeof mismatchParams;

// Try calling params
const result = mismatchParams.params(z.object({ id: z.string() }));

// Check the return type
type ResultType = typeof result;

export type { MismatchType, ResultType };
