import { Injectable } from "@nestjs/common";
import { createSigner, createVerifier } from "fast-jwt";
import { Config } from "@yasa/nest-config";
import type { JwtPayload, TokenService } from "./token-service.port";
import { jwtConfig, type JwtConfig } from "./config";

@Injectable()
export class JwtAdapter implements TokenService {
  private readonly signer: (payload: JwtPayload) => string;
  private readonly verifier: (token: string) => unknown;

  constructor(@Config(jwtConfig) options: JwtConfig) {
    this.signer = createSigner({
      key: options.secret,
      expiresIn: options.expiresIn
    });

    this.verifier = createVerifier({
      key: options.secret,
      cache: 10_000,
      cacheTTL: 30_000
    });
  }

  async sign(payload: JwtPayload): Promise<string> {
    return this.signer(payload);
  }

  async verify<T extends object = JwtPayload>(token: string): Promise<T> {
    return this.verifier(token) as T;
  }
}
