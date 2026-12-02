export const TOKEN_HASHER = Symbol("TOKEN_HASHER");

export interface TokenHasher {
  hash(token: string): Promise<string>;
  verify(token: string, hash: string): Promise<boolean>;
}
