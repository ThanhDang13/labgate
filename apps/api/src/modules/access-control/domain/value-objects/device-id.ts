import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class DeviceId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): DeviceId {
    return new DeviceId(uuidv7());
  }

  static rehydrate(value: string): DeviceId {
    return new DeviceId(value);
  }

  override toString(): string {
    return this.value;
  }
}
