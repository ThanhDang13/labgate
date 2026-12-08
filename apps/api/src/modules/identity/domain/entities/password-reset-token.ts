import { BaseEntity, Accessor } from "@yasa/ddd";
import { PasswordResetTokenId } from "@labgate/api/modules/identity/domain/value-objects/password-reset-token-id";
import { UserId } from "@labgate/api/modules/identity/domain/value-objects/user-id";
import { OtpCode } from "@labgate/api/modules/identity/domain/value-objects/otp-code";
import { PASSWORD_RESET_TOKEN_STATUS, type PasswordResetTokenStatus } from "@labgate/shared";

interface PasswordResetTokenProps {
  id: PasswordResetTokenId;
  userId: UserId;
  code: OtpCode;
  status: PasswordResetTokenStatus;
  attemptCount: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CreatePasswordResetTokenProps {
  userId: UserId;
  validityMinutes: number;
}

interface RehydratePasswordResetTokenProps {
  id: string;
  userId: string;
  code: string;
  status: PasswordResetTokenStatus;
  attemptCount: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class PasswordResetToken extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: PasswordResetTokenId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly code!: OtpCode;

  @Accessor({ touchOnSet: true })
  public status!: PasswordResetTokenStatus;

  @Accessor({ touchOnSet: true })
  public attemptCount!: number;

  @Accessor({ readonly: true })
  public readonly expiresAt!: Date;

  private constructor(props: PasswordResetTokenProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.code = props.code;
    this.status = props.status;
    this.attemptCount = props.attemptCount;
    this.expiresAt = props.expiresAt;
  }

  static create(props: CreatePasswordResetTokenProps): PasswordResetToken {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + props.validityMinutes * 60 * 1000);

    return new PasswordResetToken({
      id: PasswordResetTokenId.generate(),
      userId: props.userId,
      code: OtpCode.generate(),
      status: PASSWORD_RESET_TOKEN_STATUS.PENDING,
      attemptCount: 0,
      expiresAt,
      createdAt: now,
      updatedAt: now
    }).finishInitialization();
  }

  static rehydrate(props: RehydratePasswordResetTokenProps): PasswordResetToken {
    const token = new PasswordResetToken(
      {
        id: PasswordResetTokenId.rehydrate(props.id),
        userId: UserId.rehydrate(props.userId),
        code: OtpCode.rehydrate(props.code),
        status: props.status,
        attemptCount: props.attemptCount,
        expiresAt: props.expiresAt,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    token.createdAt = props.createdAt;
    token.updatedAt = props.updatedAt;
    return token.finishInitialization();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isPending(): boolean {
    return this.status === PASSWORD_RESET_TOKEN_STATUS.PENDING;
  }

  isValid(): boolean {
    return this.isPending() && !this.isExpired() && this.attemptCount < 3;
  }

  markAsUsed(): void {
    this.status = PASSWORD_RESET_TOKEN_STATUS.USED;
  }

  markAsExpired(): void {
    this.status = PASSWORD_RESET_TOKEN_STATUS.EXPIRED;
  }

  incrementAttempt(): void {
    this.attemptCount++;
    if (this.attemptCount >= 3) {
      this.status = PASSWORD_RESET_TOKEN_STATUS.INVALID;
    }
  }
}
