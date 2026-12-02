import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class AccessLogId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): AccessLogId {
    return new AccessLogId(uuidv7());
  }

  static rehydrate(value: string): AccessLogId {
    return new AccessLogId(value);
  }

  override toString(): string {
    return this.value;
  }
}
