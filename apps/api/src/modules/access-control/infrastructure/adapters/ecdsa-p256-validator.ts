import { Injectable } from "@nestjs/common";
import { createPublicKey } from "node:crypto";
import { PublicKeyValidator } from "@labgate/api/modules/access-control/domain/ports";

@Injectable()
export class EcdsaP256Validator implements PublicKeyValidator {
  async validate(keyString: string): Promise<boolean> {
    try {
      if (!keyString || keyString.trim().length === 0) {
        return false;
      }

      // 1. Validate Base64 format
      const base64Regex = /^[A-Za-z0-9+/=]+$/;
      if (!base64Regex.test(keyString)) {
        return false;
      }

      // 2. Decode Base64 & parse SPKI DER structure (Android PublicKey.getEncoded() format)
      const keyBuffer = Buffer.from(keyString, "base64");
      const keyObject = createPublicKey({
        key: keyBuffer,
        format: "der",
        type: "spki"
      });

      // 3. Verify key type is Elliptic Curve (EC) and curve is P-256 (prime256v1 / secp256r1)
      return (
        keyObject.asymmetricKeyType === "ec" &&
        keyObject.asymmetricKeyDetails?.namedCurve === "prime256v1"
      );
    } catch {
      return false;
    }
  }
}
