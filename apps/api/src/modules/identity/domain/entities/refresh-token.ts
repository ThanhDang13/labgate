import { BaseEntity, Accessor } from "@yasa/ddd";
import { RefreshTokenId, OpaqueToken, UserId } from "@labgate/api/modules/identity/domain/value-objects";

export class RefreshToken extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: RefreshTokenId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly token!: OpaqueToken;

  @Accessor({ readonly: true })
  public readonly expiresAt!: Date;

  @Accessor({ readonly: true, allowUndefined: true })
  public revokedAt?: Date;

  private constructor(
    props: {
      id: RefreshTokenId;
      userId: UserId;
      token: OpaqueToken;
      expiresAt: Date;
      revokedAt?: Date;
    },
    isNew = true
  ) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.token = props.token;
    this.expiresAt = props.expiresAt;
    this.revokedAt = props.revokedAt;
  }

  static create(props: { userId: UserId; expiresInDays: number }): RefreshToken {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + props.expiresInDays);

    return new RefreshToken({
      id: RefreshTokenId.create(),
      userId: props.userId,
      token: OpaqueToken.generate(),
      expiresAt
    }).finishInitialization();
  }

  static rehydrate(props: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: string;
    revokedAt?: string;
    createdAt: string;
  }): RefreshToken {
    const refreshToken = new RefreshToken(
      {
        id: RefreshTokenId.rehydrate(props.id),
        userId: UserId.rehydrate(props.userId),
        token: OpaqueToken.rehydrate(props.tokenHash), // Store hash, not raw token
        expiresAt: new Date(props.expiresAt),
        revokedAt: props.revokedAt ? new Date(props.revokedAt) : undefined
      },
      false
    );
    refreshToken.createdAt = new Date(props.createdAt);
    refreshToken.updatedAt = new Date(props.createdAt);
    return refreshToken.finishInitialization();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isRevoked(): boolean {
    return !!this.revokedAt;
  }

  isValid(): boolean {
    return !this.isExpired() && !this.isRevoked();
  }

  revoke(): void {
    this.revokedAt = new Date();
  }
}
