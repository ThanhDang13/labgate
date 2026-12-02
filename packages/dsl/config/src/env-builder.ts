import { z } from "zod";
import { CONFIG_INVALID_NUMBER } from "./errors";
export interface EnvBuilder<T = unknown> {
  readonly envVar: string;
  readonly schema: z.ZodType<T>;
  readonly isSecret: boolean;
}

class EnvBuilderImpl<T> implements EnvBuilder<T> {
  constructor(
    public readonly envVar: string,
    public readonly schema: z.ZodType<T>,
    public readonly isSecret: boolean = false
  ) {}

  string(): EnvBuilderImpl<string> {
    const schema = z.string().min(1, `${this.envVar} is required`);

    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  number(): EnvBuilderImpl<number> {
    const schema = z.string().transform((val: string) => {
      const num = Number(val);
      if (Number.isNaN(num)) {
        throw CONFIG_INVALID_NUMBER.create({
          envVar: this.envVar,
          value: val,
          isSecret: this.isSecret
        });
      }
      return num;
    });

    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  boolean(): EnvBuilderImpl<boolean> {
    const schema = z
      .enum(["true", "false", "1", "0"] as const)
      .transform((val: "true" | "false" | "1" | "0") => val === "true" || val === "1");

    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  zod<U>(schema: z.ZodType<U>): EnvBuilderImpl<U> {
    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  default<D extends T>(value: D): EnvBuilderImpl<T> {
    const schema = z
      .string()
      .optional()
      .transform((val: string | undefined) => (val === undefined ? value : this.schema.parse(val)));

    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  optional(): EnvBuilderImpl<T | undefined> {
    const schema = z
      .string()
      .optional()
      .transform((val: string | undefined) =>
        val === undefined ? undefined : this.schema.parse(val)
      );

    return new EnvBuilderImpl(this.envVar, schema, this.isSecret);
  }

  secret(): EnvBuilderImpl<T> {
    return new EnvBuilderImpl(this.envVar, this.schema, true);
  }
}

export function env(envVar: string): EnvBuilderImpl<never> {
  return new EnvBuilderImpl(envVar, null as any, false);
}
