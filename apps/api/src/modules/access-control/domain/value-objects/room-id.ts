import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class RoomId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): RoomId {
    return new RoomId(uuidv7());
  }

  static rehydrate(value: string): RoomId {
    return new RoomId(value);
  }

  override toString(): string {
    return this.value;
  }
}
