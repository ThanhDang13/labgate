import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class ReaderId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): ReaderId {
    return new ReaderId(uuidv7());
  }

  static rehydrate(value: string): ReaderId {
    return new ReaderId(value);
  }

  override toString(): string {
    return this.value;
  }
}
