import { expectTypeOf } from "vitest";
import type { HttpAdapter } from "./adapter";
import { adapter } from "./adapter-builder";

const request = async <T>(_options: { url: string; method: string }): Promise<T> => ({
  name: "Test User"
}) as T;
const stream = async function* <T>(_options: { url: string; method: string }): AsyncGenerator<T> {
  yield { name: "Test User" } as T;
};

const missing = adapter();
// @ts-expect-error missing .request() and .stream()
missing.build();

const missingStream = adapter().request(request);
// @ts-expect-error missing .stream()
missingStream.build();

const result = adapter().request(request).stream(stream).build();
expectTypeOf(result).toEqualTypeOf<HttpAdapter>();
