import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class RoomManagerId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): RoomManagerId {
    return new RoomManagerId(uuidv7());
  }

  static rehydrate(value: string): RoomManagerId {
    return new RoomManagerId(value);
  }

  override toString(): string {
    return this.value;
  }
}
