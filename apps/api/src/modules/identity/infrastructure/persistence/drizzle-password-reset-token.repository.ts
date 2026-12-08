import { Injectable } from "@nestjs/common";
import { eq, and } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";

import * as schemas from "@labgate/runtime-drizzle/schemas";
import { PasswordResetToken } from "@labgate/api/modules/identity/domain/entities";
import { PasswordResetTokenRepository } from "@labgate/api/modules/identity/application/ports";
import { PasswordResetTokenId, UserId } from "@labgate/api/modules/identity/domain/value-objects";
import { PASSWORD_RESET_TOKEN_STATUS } from "@labgate/shared";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzlePasswordResetTokenRepository implements PasswordResetTokenRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(token: PasswordResetToken): Promise<void> {
    await this.txHost.tx
      .insert(schemas.passwordResetTokens)
      .values({
        id: token.id.toString(),
        userId: token.userId.toString(),
        code: token.code.toString(),
        status: token.status,
        attemptCount: token.attemptCount,
        expiresAt: token.expiresAt.toISOString(),
        createdAt: token.createdAt.toISOString(),
        updatedAt: token.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.passwordResetTokens.id,
        set: {
          status: token.status,
          attemptCount: token.attemptCount,
          updatedAt: token.updatedAt.toISOString()
        }
      });
  }

  async findById(id: PasswordResetTokenId): Promise<PasswordResetToken | null> {
    const row = await this.txHost.tx.query.passwordResetTokens.findFirst({
      where: eq(schemas.passwordResetTokens.id, id.toString())
    });

    if (!row) return null;

    return PasswordResetToken.rehydrate({
      id: row.id,
      userId: row.userId,
      code: row.code,
      status: row.status,
      attemptCount: row.attemptCount,
      expiresAt: new Date(row.expiresAt),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findPendingByUserId(userId: UserId): Promise<PasswordResetToken | null> {
    const row = await this.txHost.tx.query.passwordResetTokens.findFirst({
      where: and(
        eq(schemas.passwordResetTokens.userId, userId.toString()),
        eq(schemas.passwordResetTokens.status, PASSWORD_RESET_TOKEN_STATUS.PENDING)
      ),
      orderBy: (tokens, { desc }) => [desc(tokens.createdAt)]
    });

    if (!row) return null;

    return PasswordResetToken.rehydrate({
      id: row.id,
      userId: row.userId,
      code: row.code,
      status: row.status,
      attemptCount: row.attemptCount,
      expiresAt: new Date(row.expiresAt),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async invalidatePendingTokensByUserId(userId: UserId): Promise<void> {
    await this.txHost.tx
      .update(schemas.passwordResetTokens)
      .set({
        status: PASSWORD_RESET_TOKEN_STATUS.INVALID,
        updatedAt: new Date().toISOString()
      })
      .where(
        and(
          eq(schemas.passwordResetTokens.userId, userId.toString()),
          eq(schemas.passwordResetTokens.status, PASSWORD_RESET_TOKEN_STATUS.PENDING)
        )
      );
  }
}
