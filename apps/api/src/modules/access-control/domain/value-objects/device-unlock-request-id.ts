import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class DeviceUnlockRequestId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): DeviceUnlockRequestId {
    return new DeviceUnlockRequestId(uuidv7());
  }

  static rehydrate(value: string): DeviceUnlockRequestId {
    return new DeviceUnlockRequestId(value);
  }

  override toString(): string {
    return this.value;
  }
}
