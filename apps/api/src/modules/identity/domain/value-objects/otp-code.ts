import { ValueObject } from "@yasa/ddd";

export class OtpCode extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): OtpCode {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    return new OtpCode(code);
  }

  static rehydrate(value: string): OtpCode {
    if (!/^\d{6}$/.test(value)) {
      throw new Error("OTP code must be 6 digits");
    }
    return new OtpCode(value);
  }

  override toString(): string {
    return this.value;
  }
}
