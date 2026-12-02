import { ValueObject } from "@yasa/ddd";
import type {
  PublicKeyValidator,
  SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import { INVALID_PUBLIC_KEY } from "@labgate/api/modules/access-control/domain/errors";

export class PublicKey extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static async create(keyString: string, validator: PublicKeyValidator): Promise<PublicKey> {
    const isValid = await validator.validate(keyString);
    if (!isValid) {
      throw INVALID_PUBLIC_KEY.create();
    }
    return new PublicKey(keyString);
  }

  static rehydrate(value: string): PublicKey {
    return new PublicKey(value);
  }

  async verify(message: string, signature: string, verifier: SignatureVerifier): Promise<boolean> {
    return verifier.verify(message, signature, this.value);
  }

  override toString(): string {
    return this.value;
  }
}
