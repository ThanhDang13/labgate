import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";
import type { TokenHasher } from "@labgate/api/modules/identity/domain/ports";

@Injectable()
export class Sha256TokenHasher implements TokenHasher {
  async hash(token: string): Promise<string> {
    return createHash("sha256").update(token).digest("hex");
  }

  async verify(token: string, hash: string): Promise<boolean> {
    const computed = await this.hash(token);
    return computed === hash;
  }
}
