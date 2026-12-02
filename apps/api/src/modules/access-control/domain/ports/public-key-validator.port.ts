export const PUBLIC_KEY_VALIDATOR = Symbol("PUBLIC_KEY_VALIDATOR");

export interface PublicKeyValidator {
  validate(keyString: string): Promise<boolean>;
}
