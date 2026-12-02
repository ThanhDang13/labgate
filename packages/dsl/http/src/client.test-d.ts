import { z } from "zod";
import { adapter } from "./adapter-builder";
import { contract } from "./builder";
import { client } from "./client";

// Augment AuthMethods for testing
declare module "./types" {
  interface AuthMethods {
    jwt: void;
  }
}

// Mock adapter for testing
const mockAdapter = adapter()
  .request(async <T>(_options: any) => ({ name: "Test User" }) as T)
  .stream(async function* <T>(_options: any) {
    yield { name: "Test User" } as T;
  })
  .build();

// Build client
const httpClient = client().adapter(mockAdapter).baseUrl("https://api.example.com").build();

// Test 1: Contract with params and response
const withParamsContract = contract("test.params")
  .get("/users/:userId")
  .version("v1")
  .status(200)
  .params(z.object({ userId: z.string() }))
  .response(z.object({ name: z.string() }))
  .build();

// Should work: fluent builder with params
httpClient.call(withParamsContract).params({ userId: "123" });

// Should work: envelope style
httpClient.call(withParamsContract).envelope({
  params: { userId: "123" }
});

// @ts-expect-error - should fail: missing params
httpClient.call(withParamsContract).envelope({});

// @ts-expect-error - should fail: wrong param type
httpClient.call(withParamsContract).params({ userId: 123 });

// Test 2: Contract with no schemas
const noSchemasContract = contract("test.no_schemas")
  .get("/health")
  .version("v1")
  .status(200)
  .build();

// Should work: no params needed
httpClient.call(noSchemasContract);
httpClient.call(noSchemasContract).envelope({});

// Test 3: Contract with query
const withQueryContract = contract("test.query")
  .get("/search")
  .version("v1")
  .status(200)
  .query(z.object({ q: z.string(), limit: z.number().optional() }))
  .response(z.object({ results: z.array(z.string()) }))
  .build();

// Should work: query via fluent builder
httpClient.call(withQueryContract).query({ q: "test", limit: 10 });

// Should work: query via envelope
httpClient.call(withQueryContract).envelope({
  query: { q: "test" }
});

// @ts-expect-error - should fail: missing query
httpClient.call(withQueryContract).envelope({});

// Test 4: Contract with body
const withBodyContract = contract("test.body")
  .post("/users")
  .version("v1")
  .status(201)
  .body(z.object({ name: z.string(), email: z.string() }))
  .response(z.object({ id: z.string() }))
  .build();

// Should work: body via fluent builder
httpClient.call(withBodyContract).body({ name: "John", email: "john@example.com" });

// Should work: body via envelope
httpClient.call(withBodyContract).envelope({
  body: { name: "John", email: "john@example.com" }
});

// @ts-expect-error - should fail: missing body
httpClient.call(withBodyContract).envelope({});

// Test 5: Contract with all schemas
const withAllSchemasContract = contract("test.all")
  .post("/users/:userId/posts")
  .version("v1")
  .status(201)
  .params(z.object({ userId: z.string() }))
  .query(z.object({ draft: z.boolean().optional() }))
  .body(z.object({ title: z.string(), content: z.string() }))
  .response(z.object({ postId: z.string() }))
  .build();

// Should work: all inputs via separate methods
httpClient
  .call(withAllSchemasContract)
  .params({ userId: "123" })
  .query({ draft: true })
  .body({ title: "Test", content: "Content" });

// Should work: all inputs via envelope
httpClient.call(withAllSchemasContract).envelope({
  params: { userId: "123" },
  query: { draft: true },
  body: { title: "Test", content: "Content" }
});

// Should work: with timeout chaining
httpClient
  .call(withAllSchemasContract)
  .params({ userId: "123" })
  .query({ draft: true })
  .body({ title: "Test", content: "Content" })
  .timeout(5000);

// @ts-expect-error - should fail: missing params
httpClient.call(withAllSchemasContract).envelope({
  query: { draft: true },
  body: { title: "Test", content: "Content" }
});

// Test 6: Await syntax (thenable pattern)
async function testThenable() {
  // Should work: await the builder directly
  const user = await httpClient.call(withParamsContract).params({ userId: "123" });
  const name: string = user.name;

  // Should work: explicit execute
  const user2 = await httpClient.call(withParamsContract).params({ userId: "456" }).execute();
  const name2: string = user2.name;

  return { name, name2 };
}
