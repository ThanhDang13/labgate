import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class PasswordResetTokenId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): PasswordResetTokenId {
    return new PasswordResetTokenId(uuidv7());
  }

  static rehydrate(value: string): PasswordResetTokenId {
    return new PasswordResetTokenId(value);
  }

  override toString(): string {
    return this.value;
  }
}
