import { Injectable, Inject } from "@nestjs/common";
import { eq, lt } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";

import * as schemas from "@labgate/runtime-drizzle/schemas";
import { RefreshToken } from "@labgate/api/modules/identity/domain/entities";
import { RefreshTokenRepository } from "@labgate/api/modules/identity/application/ports";
import { TOKEN_HASHER, type TokenHasher } from "@labgate/api/modules/identity/domain/ports";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleRefreshTokenRepository implements RefreshTokenRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: TokenHasher
  ) {}

  async save(token: RefreshToken): Promise<void> {
    const tokenId = token.id.toString();
    const tokenHash = await token.token.hash(this.tokenHasher);

    await this.txHost.tx
      .insert(schemas.refreshTokens)
      .values({
        id: tokenId,
        userId: token.userId.toString(),
        tokenHash,
        expiresAt: token.expiresAt,
        revokedAt: token.revokedAt ?? null,
        createdAt: token.createdAt
      })
      .onConflictDoUpdate({
        target: schemas.refreshTokens.id,
        set: {
          revokedAt: token.revokedAt ?? null
        }
      });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const row = await this.txHost.tx.query.refreshTokens.findFirst({
      where: eq(schemas.refreshTokens.tokenHash, tokenHash)
    });

    if (!row) return null;

    return RefreshToken.rehydrate({
      id: row.id,
      userId: row.userId,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt.toISOString(),
      revokedAt: row.revokedAt?.toISOString(),
      createdAt: row.createdAt.toISOString()
    });
  }

  async findByUserId(userId: string): Promise<RefreshToken[]> {
    const rows = await this.txHost.tx
      .select()
      .from(schemas.refreshTokens)
      .where(eq(schemas.refreshTokens.userId, userId));

    return rows.map((row) =>
      RefreshToken.rehydrate({
        id: row.id,
        userId: row.userId,
        tokenHash: row.tokenHash,
        expiresAt: row.expiresAt.toISOString(),
        revokedAt: row.revokedAt?.toISOString(),
        createdAt: row.createdAt.toISOString()
      })
    );
  }

  async revokeByUserId(userId: string): Promise<void> {
    await this.txHost.tx
      .update(schemas.refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(schemas.refreshTokens.userId, userId));
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await this.txHost.tx
      .update(schemas.refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(schemas.refreshTokens.tokenHash, tokenHash));
  }

  async deleteExpired(): Promise<void> {
    await this.txHost.tx
      .delete(schemas.refreshTokens)
      .where(lt(schemas.refreshTokens.expiresAt, new Date()));
  }
}
