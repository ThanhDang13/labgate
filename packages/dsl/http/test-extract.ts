import { z } from "zod";
import type { ContractDefinition } from "./src/types";

type TestDef = ContractDefinition<
  "GET",
  "/users/:userId",
  "v1",
  200,
  undefined,
  never,
  never,
  z.ZodObject<{ userId: z.ZodString }>,
  z.ZodObject<{ name: z.ZodString }>
>;

type ExtractParamsInput<T extends ContractDefinition> =
  T['params'] extends z.ZodType ? z.input<T['params']> : never;

type Test = ExtractParamsInput<TestDef>;
//   ^? Should be { userId: string }

export type { Test };
