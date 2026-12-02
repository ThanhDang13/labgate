export const SIGNATURE_VERIFIER = Symbol("SIGNATURE_VERIFIER");

export interface SignatureVerifier {
  verify(message: string, signature: string, publicKey: string): Promise<boolean>;
}
