import { Injectable } from "@nestjs/common";
import { createPublicKey, createVerify } from "node:crypto";
import { SignatureVerifier } from "@labgate/api/modules/access-control/domain/ports";

@Injectable()
export class EcdsaSignatureVerifier implements SignatureVerifier {
  async verify(message: string, signature: string, publicKey: string): Promise<boolean> {
    try {
      if (!message || !signature || !publicKey) {
        return false;
      }

      // 1. Import the Base64-encoded SPKI DER public key from Android Keystore
      const keyObject = createPublicKey({
        key: Buffer.from(publicKey, "base64"),
        format: "der",
        type: "spki"
      });

      // 2. Verify the ASN.1 DER Base64 signature against the UTF-8 message
      const verifier = createVerify("SHA256");
      verifier.update(message, "utf8");
      verifier.end();

      const signatureBuffer = Buffer.from(signature, "base64");
      return verifier.verify(keyObject, signatureBuffer);
    } catch {
      return false;
    }
  }
}
