import type { z } from "zod";
import { assertName, createRegistry } from "@yasa/primitives";
import type { Name } from "@yasa/primitives";
import type { LogLevel } from "./types";
import { isLogValidationEnabled } from "./options";
import { createRedactor } from "@yasa/primitives";
import { getLogSink } from "./sink";

export type Shape = z.ZodObject<z.ZodRawShape>;

const registry = createRegistry("logger");

export interface LogDefinition<S extends Shape> {
  readonly name: Name;
  readonly level: LogLevel;
  readonly fields: S;
  log(fields: z.input<S>): void;
  withError(err: unknown): { log(fields: z.input<S>): void };
}

export function defineLog<S extends Shape>(
  name: Name,
  def: {
    level: LogLevel;
    fields: S;
    redact?: readonly (keyof z.input<S> & string)[];
  }
): LogDefinition<S> {
  assertName(name, (value) => `Invalid event name "${value}" (expected domain.action)`);
  const redact = createRedactor(def.redact);

  function emit(fields: z.input<S>, err?: unknown): void {
    try {
      const sink = getLogSink();
      if (sink.isEnabled && !sink.isEnabled(def.level)) return;

      if (isLogValidationEnabled()) {
        const parsed = def.fields.safeParse(fields);
        if (!parsed.success) {
          console.warn(`[dsl-logger] invalid fields for "${name}"`, parsed.error.issues);
        }
      }

      const safe = redact(fields as Record<string, unknown>);
      sink({
        level: def.level,
        event: name,
        fields: err === undefined ? safe : { ...safe, err }
      });
    } catch (e) {
      console.warn(`[dsl-logger] failed to log "${name}"`, e);
    }
  }

  const definition: LogDefinition<S> = Object.freeze({
    name,
    level: def.level,
    fields: def.fields,
    log: (fields: z.input<S>) => emit(fields),
    withError: (err: unknown) => ({ log: (fields: z.input<S>) => emit(fields, err) })
  });

  registry.register(name, definition);
  return definition;
}
