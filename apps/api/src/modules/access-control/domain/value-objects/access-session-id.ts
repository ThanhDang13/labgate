import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class AccessSessionId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): AccessSessionId {
    return new AccessSessionId(uuidv7());
  }

  static rehydrate(value: string): AccessSessionId {
    return new AccessSessionId(value);
  }

  override toString(): string {
    return this.value;
  }
}
