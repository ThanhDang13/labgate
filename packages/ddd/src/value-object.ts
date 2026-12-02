import { inspect } from "node:util";
import { REDACTED_TEXT } from "@yasa/primitives";

export abstract class ValueObject<T> {
  protected constructor(protected readonly _value: T) {}

  get value(): T {
    return this._value;
  }

  toString(): string {
    return String(this._value);
  }

  equals(other: this): boolean {
    return this._value === other._value;
  }

  protected isSensitive(): boolean {
    return false;
  }

  [inspect.custom](): unknown {
    return this.isSensitive() ? REDACTED_TEXT : this.value;
  }
}
