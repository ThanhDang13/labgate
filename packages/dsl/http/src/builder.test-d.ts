import { z } from "zod";
import type { Contract } from "./types";
import { contract } from "./builder";

// First, augment AuthMethods for testing
declare module "./types" {
  interface AuthMethods {
    jwt: void;
  }
}

// a) nothing set
const none = contract("test.none");
// @ts-expect-error missing method, path, version, status
none.build();

// b) missing only method
const noMethod = contract("test.no_method").version("v1").status(200);
// @ts-expect-error missing method (get/post/put/patch/delete)
noMethod.build();

// c) missing only path
const noPath = contract("test.no_path").version("v1").status(200);
// @ts-expect-error missing path
noPath.build();

// d) missing only version
const noVersion = contract("test.no_version").post("/test").status(200);
// @ts-expect-error missing version
noVersion.build();

// e) missing only status
const noStatus = contract("test.no_status").post("/test").version("v1");
// @ts-expect-error missing status
noStatus.build();

// f) params mismatch - path expects :userId but schema has different keys
const mismatchParams = contract("test.mismatch").get("/users/:userId").version("v1").status(200);
// @ts-expect-error params don't match path
mismatchParams.params(z.object({ id: z.string() })).build();

// g) params mismatch - missing path param
const missingParam = contract("test.missing")
  .get("/users/:userId/posts/:postId")
  .version("v1")
  .status(200);
// @ts-expect-error missing postId in params
missingParam.params(z.object({ userId: z.string() })).build();

// h) happy path - simple contract
const simple = contract("test.simple")
  .post("/auth/login")
  .version("v1")
  .status(200)
  .summary("User login")
  .body(z.object({ email: z.string(), password: z.string() }))
  .response(z.object({ token: z.string() }))
  .build();

// Verify literal types are preserved in the contract definition
type SimpleContract = typeof simple;
type SimpleDef = SimpleContract extends Contract<infer D> ? D : never;
type _AssertMethod = SimpleDef["method"] extends "POST" ? true : never;
type _AssertStatus = SimpleDef["status"] extends 200 ? true : never;
type _AssertPath = SimpleDef["path"] extends "/auth/login" ? true : never;
type _AssertVersion = SimpleDef["version"] extends "v1" ? true : never;

// i) happy path - with path params
const withParams = contract("test.with_params")
  .get("/users/:userId/posts/:postId")
  .version("v1")
  .status(200)
  .params(z.object({ userId: z.string(), postId: z.string() }))
  .response(z.object({ title: z.string() }))
  .build();

type WithParamsContract = typeof withParams;
type WithParamsDef = WithParamsContract extends Contract<infer D> ? D : never;
type _AssertGetMethod = WithParamsDef["method"] extends "GET" ? true : never;
type _AssertParamsPath = WithParamsDef["path"] extends "/users/:userId/posts/:postId"
  ? true
  : never;

// j) happy path - with auth
const withAuth = contract("test.with_auth")
  .get("/profile")
  .version("v1")
  .status(200)
  .protected("jwt")
  .response(z.object({ name: z.string() }))
  .build();

type WithAuthContract = typeof withAuth;
type WithAuthDef = WithAuthContract extends Contract<infer D> ? D : never;
type _AssertAuth = WithAuthDef["auth"] extends "jwt" ? true : never;

// k) runtime methods work
simple.getFullPath(); // returns string
simple.getStatus(); // returns number
simple.getMethod(); // returns HttpMethod
simple.getAuth(); // returns keyof AuthMethods | undefined
