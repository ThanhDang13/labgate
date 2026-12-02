import { z } from "zod";
import type { ValidateParams, EnforceValidation } from "./src/path-validation";

// Create actual Zod schemas
const schema1 = z.object({ id: z.string() });
const schema2 = z.object({ userId: z.string() });
const schema3 = z.object({ userId: z.string() });

// Test what EnforceValidation returns
type Test1 = EnforceValidation<"/users/:userId", typeof schema1>;
type Test2 = EnforceValidation<"/users/:userId", typeof schema2>;
type Test3 = EnforceValidation<"/users/:userId/posts/:postId", typeof schema3>;

// What does ValidateParams return?
type Validate1 = ValidateParams<"/users/:userId", typeof schema1>;
type Validate2 = ValidateParams<"/users/:userId", typeof schema2>;

export type { Test1, Test2, Test3, Validate1, Validate2 };

