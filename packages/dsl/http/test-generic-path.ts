import { z } from "zod";
import type { ValidateParams } from "./src/path-validation";

// Test with generic TPath
function genericPathTest<TPath extends string, T extends z.ZodObject<any>>(
  schema: ValidateParams<TPath, T>
): void {}

// Test with TPath & string
function intersectionPathTest<TPath extends string | undefined, T extends z.ZodObject<any>>(
  schema: ValidateParams<TPath & string, T>
): void {}

// Call it
const bad = z.object({ id: z.string() });

// This should show good error (literal path)
genericPathTest<"/users/:userId", typeof bad>(bad);

// This might show "never" (TPath & string with generic)
intersectionPathTest<"/users/:userId", typeof bad>(bad);

export {};
