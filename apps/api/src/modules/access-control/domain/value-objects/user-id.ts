import { ValueObject } from "@yasa/ddd";

export class UserId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static rehydrate(value: string): UserId {
    return new UserId(value);
  }

  override toString(): string {
    return this.value;
  }
}
