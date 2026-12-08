import type { PasswordResetToken } from "@labgate/api/modules/identity/domain/entities";
import type { PasswordResetTokenId, UserId } from "@labgate/api/modules/identity/domain/value-objects";

export const PASSWORD_RESET_TOKEN_REPOSITORY = Symbol("PASSWORD_RESET_TOKEN_REPOSITORY");

export interface PasswordResetTokenRepository {
  save(token: PasswordResetToken): Promise<void>;
  findById(id: PasswordResetTokenId): Promise<PasswordResetToken | null>;
  findPendingByUserId(userId: UserId): Promise<PasswordResetToken | null>;
  invalidatePendingTokensByUserId(userId: UserId): Promise<void>;
}
