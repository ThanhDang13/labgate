import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class RefreshTokenId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(): RefreshTokenId {
    return new RefreshTokenId(uuidv7());
  }

  static rehydrate(value: string): RefreshTokenId {
    return new RefreshTokenId(value);
  }

  override toString(): string {
    return this.value;
  }
}
