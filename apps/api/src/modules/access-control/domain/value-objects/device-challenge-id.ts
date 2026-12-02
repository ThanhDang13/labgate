import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class DeviceChallengeId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): DeviceChallengeId {
    return new DeviceChallengeId(uuidv7());
  }

  static rehydrate(value: string): DeviceChallengeId {
    return new DeviceChallengeId(value);
  }

  override toString(): string {
    return this.value;
  }
}
