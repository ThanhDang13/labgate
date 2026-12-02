import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class Nonce extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): Nonce {
    return new Nonce(uuidv7());
  }

  static rehydrate(value: string): Nonce {
    return new Nonce(value);
  }

  override toString(): string {
    return this.value;
  }
}
