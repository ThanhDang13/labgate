import { config } from "./config-builder";
import { env } from "./env-builder";
import { expectTypeOf } from "vitest";

import { z } from "zod";

// Basic field types work
const basic = config("test.basic")
  .field("host", env("HOST").string())
  .field("port", env("PORT").number())
  .field("debug", env("DEBUG").boolean());

// Type inference works in practice
basic.load({ HOST: "localhost", PORT: "3000", DEBUG: "true" });
const basicCfg = basic.get();
expectTypeOf(basicCfg.host).toBeString();
expectTypeOf(basicCfg.port).toBeNumber();
expectTypeOf(basicCfg.debug).toBeBoolean();

// Derives work
const withDerive = config("test.derive")
  .field("host", env("HOST").string())
  .field("port", env("PORT").number())
  .derive("url", (c) => {
    // c is properly typed with previous fields
    expectTypeOf(c.host).toBeString();
    expectTypeOf(c.port).toBeNumber();
    return `http://${c.host}:${c.port}`;
  });

const deriveCfg = withDerive.get();
expectTypeOf(deriveCfg.url).toBeString();

// Secrets tracked
const withSecret = config("test.secret").field("password", env("PASSWORD").string().secret());

expectTypeOf(withSecret.secrets).toMatchTypeOf<readonly string[]>();

// Metadata
const def = config("test.metadata").field("x", env("X").string());

expectTypeOf(def.name).toBeString();
expectTypeOf(def.token).toBeSymbol();
expectTypeOf(def.load).toBeFunction();
expectTypeOf(def.safeLoad).toBeFunction();
expectTypeOf(def.get).toBeFunction();
