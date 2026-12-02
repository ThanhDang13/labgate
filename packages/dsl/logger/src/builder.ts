import type { z } from "zod";
import type { Name, CompileError } from "@yasa/primitives";
import type { LogLevel } from "./types";
import type { LogDefinition, Shape } from "./define";
import { defineLog } from "./define";

interface BuilderState<
  TEvent extends Name | undefined,
  TLevel extends LogLevel | undefined,
  S extends Shape | undefined
> {
  readonly event: TEvent;
  readonly level: TLevel;
  readonly fields: S;
  readonly redact: readonly string[];
}

type MissingParts<
  TEvent extends Name | undefined,
  TLevel extends LogLevel | undefined,
  S extends Shape | undefined
> =
  | ([TEvent] extends [Name] ? never : ".event()")
  | ([TLevel] extends [LogLevel] ? never : ".level()")
  | ([S] extends [Shape] ? never : ".fields()");

type BuildGuard<
  TEvent extends Name | undefined,
  TLevel extends LogLevel | undefined,
  S extends Shape | undefined,
  Self
> = [MissingParts<TEvent, TLevel, S>] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TEvent, TLevel, S>}`>;

type RedactGuard<S extends Shape | undefined, Self> = [S] extends [Shape]
  ? Self
  : CompileError<"Cannot call .redact() before .fields() - call .fields(schema) first">;

export class LogBuilder<
  TEvent extends Name | undefined = undefined,
  TLevel extends LogLevel | undefined = undefined,
  S extends Shape | undefined = undefined
> {
  private constructor(private readonly state: BuilderState<TEvent, TLevel, S>) {}

  static create(): LogBuilder<undefined, undefined, undefined> {
    return new LogBuilder<undefined, undefined, undefined>({
      event: undefined,
      level: undefined,
      fields: undefined,
      redact: []
    });
  }

  event<E extends Name>(event: E): LogBuilder<E, TLevel, S> {
    return new LogBuilder({
      ...this.state,
      event
    });
  }

  level<L extends LogLevel>(level: L): LogBuilder<TEvent, L, S> {
    return new LogBuilder({
      ...this.state,
      level
    });
  }

  fields<T extends Shape>(schema: T): LogBuilder<TEvent, TLevel, T> {
    return new LogBuilder({
      event: this.state.event,
      level: this.state.level,
      fields: schema,
      redact: this.state.redact
    });
  }

  redact<K extends keyof z.input<NonNullable<S>> & string>(
    this: RedactGuard<S, LogBuilder<TEvent, TLevel, S>>,
    ...keys: readonly K[]
  ): LogBuilder<TEvent, TLevel, S> {
    const self = this as unknown as LogBuilder<TEvent, TLevel, S>;
    return new LogBuilder({
      ...self.state,
      redact: Array.from(new Set([...self.state.redact, ...keys]))
    });
  }

  build(
    this: BuildGuard<TEvent, TLevel, S, LogBuilder<TEvent, TLevel, S>>
  ): S extends Shape ? LogDefinition<S> : never {
    const self = this as unknown as LogBuilder<TEvent, TLevel, S>;
    return defineLog(self.state.event as Name, {
      level: self.state.level as LogLevel,
      fields: self.state.fields as Shape,
      redact: self.state.redact.length > 0 ? self.state.redact : undefined
    }) as S extends Shape ? LogDefinition<S> : never;
  }
}

export function log(): LogBuilder<undefined, undefined, undefined> {
  return LogBuilder.create();
}
