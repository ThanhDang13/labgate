import type { Name } from "@yasa/primitives";
import { assertName } from "@yasa/primitives";
import type { z } from "zod";
import type { EnvBuilder } from "./env-builder";
import type { ConfigToken } from "./token";
import { createTokenFromName } from "./token";
import { isSensitiveKey, REDACTED_TEXT } from "@yasa/primitives";
import { registerDefinition, hasDefinition, storeValue, getValue, hasValue } from "./registry";
import {
  CONFIG_DUPLICATE_NAME,
  CONFIG_VALIDATION_FAILED,
  CONFIG_DERIVE_FAILED,
  CONFIG_NOT_LOADED,
  CONFIG_DUPLICATE_KEY
} from "./errors";

interface FieldDef<T> {
  type: "field";
  key: string;
  envVar: string;
  schema: z.ZodType<T>;
  isSecret: boolean;
}

interface DeriveDef<TShape, T> {
  type: "derive";
  key: string;
  fn: (config: TShape) => T;
  isSecret: boolean;
}

type AnyFieldOrDerive = FieldDef<any> | DeriveDef<any, any>;

export interface ValidationIssue {
  key: string;
  envVar?: string;
  reason: string;
  received?: unknown;
}

export interface SafeLoadResult<T> {
  ok: boolean;
  value?: T;
  issues?: ValidationIssue[];
}

export interface ConfigDefinition<T> {
  readonly token: ConfigToken<T>;
  readonly name: Name;
  readonly secrets: readonly string[];
  load(env: Record<string, string | undefined>): void;
  safeLoad(env: Record<string, string | undefined>): SafeLoadResult<T>;
  get(): T;
}

export class ConfigBuilder<
  TShape extends Record<string, any> = {}
> implements ConfigDefinition<TShape> {
  readonly token: ConfigToken<TShape>;
  readonly secrets: readonly string[];

  constructor(
    readonly name: Name,
    private readonly defs: AnyFieldOrDerive[]
  ) {
    this.token = createTokenFromName<TShape>(name);
    this.secrets = defs
      .filter((d) => (d.type === "field" && d.isSecret) || (d.type === "derive" && d.isSecret))
      .map((d) => d.key);
  }

  field<K extends string, V>(
    this: ConfigBuilder<TShape>,
    key: K,
    source: EnvBuilder<V>
  ): ConfigBuilder<TShape & Record<K, V>> {
    // Check duplicate key
    if (this.defs.some((d) => d.key === key)) {
      throw CONFIG_DUPLICATE_KEY.create({ namespace: this.name, key });
    }

    const fieldDef: FieldDef<V> = {
      type: "field",
      key,
      envVar: source.envVar,
      schema: source.schema,
      isSecret: source.isSecret
    };

    return new ConfigBuilder(this.name, [...this.defs, fieldDef]);
  }

  derive<K extends string, V>(
    this: ConfigBuilder<TShape>,
    key: K,
    fn: (config: TShape) => V,
    opts?: { secret?: boolean }
  ): ConfigBuilder<TShape & Record<K, V>> {
    // Check duplicate key
    if (this.defs.some((d) => d.key === key)) {
      throw CONFIG_DUPLICATE_KEY.create({ namespace: this.name, key });
    }

    const deriveDef: DeriveDef<TShape, V> = {
      type: "derive",
      key,
      fn,
      isSecret: opts?.secret ?? false
    };

    return new ConfigBuilder(this.name, [...this.defs, deriveDef]);
  }

  safeLoad(env: Record<string, string | undefined>): SafeLoadResult<TShape> {
    const isFieldSensitive = (field: FieldDef<unknown>) =>
      field.isSecret || isSensitiveKey(field.key) || isSensitiveKey(field.envVar);

    const formatReceived = (field: FieldDef<unknown>, rawValue: string | undefined) => {
      if (isFieldSensitive(field)) {
        return REDACTED_TEXT;
      }
      return rawValue;
    };

    const issues: ValidationIssue[] = [];
    const parsed: Record<string, any> = {};

    // Parse all fields
    for (const def of this.defs) {
      if (def.type !== "field") continue;

      const field = def as FieldDef<any>;
      const rawValue = env[field.envVar];

      try {
        const result = field.schema.safeParse(rawValue);
        if (!result.success) {
          const zodIssue = result.error.issues[0];
          issues.push({
            key: field.key,
            envVar: field.envVar,
            reason: zodIssue?.message || "Validation failed",
            received: formatReceived(field, rawValue)
          });
        } else {
          parsed[field.key] = result.data;
        }
      } catch (err) {
        issues.push({
          key: field.key,
          envVar: field.envVar,
          reason: err instanceof Error ? err.message : String(err),
          received: formatReceived(field, rawValue)
        });
      }
    }

    if (issues.length > 0) {
      return { ok: false, issues };
    }

    // Run derives
    try {
      for (const def of this.defs) {
        if (def.type !== "derive") continue;

        const derive = def as DeriveDef<TShape, any>;
        try {
          parsed[derive.key] = derive.fn(parsed as TShape);
        } catch (err) {
          throw CONFIG_DERIVE_FAILED.create({
            namespace: this.name,
            key: derive.key,
            cause: err
          });
        }
      }
    } catch (err) {
      throw err;
    }

    storeValue(this.token, parsed as TShape);
    return { ok: true, value: parsed as TShape };
  }

  load(env: Record<string, string | undefined>): void {
    const result = this.safeLoad(env);
    if (!result.ok) {
      throw CONFIG_VALIDATION_FAILED.create({
        namespace: this.name,
        issues: result.issues || []
      });
    }
  }

  get(): TShape {
    if (!hasValue(this.token)) {
      throw CONFIG_NOT_LOADED.create({ namespace: this.name });
    }
    return getValue(this.token)!;
  }
}

export function config(name: Name): ConfigBuilder<{}> {
  assertName(
    name,
    (value) => `Invalid config name "${value}" - must match pattern domain.resource`
  );

  if (hasDefinition(name)) {
    throw CONFIG_DUPLICATE_NAME.create({ name });
  }

  const builder = new ConfigBuilder(name, []);
  registerDefinition(name, builder);

  return builder;
}
