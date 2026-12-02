import { z } from "zod";
import type { HttpAdapter } from "./src/adapter";
import { contract } from "./src/builder";
import { client } from "./src/client";

// Mock adapter
const mockAdapter: HttpAdapter = {
  request: async <T>(_options: any): Promise<T> => ({ success: true }) as T,
  stream: async function* <T>(_options: any): AsyncGenerator<T> {
    yield { success: true } as T;
  }
};

// Build client
const minimal = client().adapter(mockAdapter).baseUrl("https://api.example.com").build();

// Check the type of minimal
type MinimalType = typeof minimal;

// Build contract
const withParamsContract = contract("test.params")
  .get("/users/:userId")
  .version("v1")
  .status(200)
  .params(z.object({ userId: z.string() }))
  .response(z.object({ name: z.string() }))
  .build();

// Check contract type
type ContractType = typeof withParamsContract;

// Try to call
minimal.call(withParamsContract, {
  params: { userId: "123" }
});

export type { MinimalType, ContractType };
