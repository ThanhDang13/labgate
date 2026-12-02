import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class RoomAccessId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): RoomAccessId {
    return new RoomAccessId(uuidv7());
  }

  static rehydrate(value: string): RoomAccessId {
    return new RoomAccessId(value);
  }

  override toString(): string {
    return this.value;
  }
}
