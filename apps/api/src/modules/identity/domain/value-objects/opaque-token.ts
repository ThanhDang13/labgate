import { ValueObject } from "@yasa/ddd";
import { randomBytes } from "crypto";
import { TokenHasher } from "@labgate/api/modules/identity/domain/ports";

export class OpaqueToken extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): OpaqueToken {
    // Generate a cryptographically secure random token (32 bytes = 256 bits)
    const token = randomBytes(32).toString("base64url");
    return new OpaqueToken(token);
  }

  static rehydrate(value: string): OpaqueToken {
    return new OpaqueToken(value);
  }

  async hash(hasher: TokenHasher): Promise<string> {
    return hasher.hash(this.value);
  }

  async verify(hash: string, hasher: TokenHasher): Promise<boolean> {
    return hasher.verify(this.value, hash);
  }

  override toString(): string {
    return this.value;
  }
}
