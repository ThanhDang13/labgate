import { BaseEntity, Accessor } from "@yasa/ddd";
import { DeviceChallengeId } from "@labgate/api/modules/access-control/domain/value-objects/device-challenge-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { Nonce } from "@labgate/api/modules/access-control/domain/value-objects/nonce";
import { CHALLENGE_STATUS, type ChallengeStatus } from "@labgate/shared";
import { CHALLENGE_EXHAUSTED, CHALLENGE_EXPIRED } from "@labgate/api/modules/access-control/domain/errors";

interface DeviceChallengeProps {
  id: DeviceChallengeId;
  userId: UserId;
  nonce: Nonce;
  status: ChallengeStatus;
  attemptCount: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateDeviceChallengeProps {
  userId: UserId;
  expiresInMinutes: number;
}

interface RehydrateDeviceChallengeProps {
  id: string;
  userId: string;
  nonce: string;
  status: ChallengeStatus;
  attemptCount: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class DeviceChallenge extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: DeviceChallengeId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly nonce!: Nonce;

  @Accessor({ touchOnSet: true })
  public status!: ChallengeStatus;

  @Accessor({ touchOnSet: true })
  public attemptCount!: number;

  @Accessor({ readonly: true })
  public readonly expiresAt!: Date;

  private constructor(
    props: DeviceChallengeProps,
    isNew = true
  ) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.nonce = props.nonce;
    this.status = props.status;
    this.attemptCount = props.attemptCount;
    this.expiresAt = props.expiresAt;
  }

  static create(props: CreateDeviceChallengeProps): DeviceChallenge {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + props.expiresInMinutes * 60 * 1000);

    return new DeviceChallenge({
      id: DeviceChallengeId.generate(),
      userId: props.userId,
      nonce: Nonce.generate(),
      status: CHALLENGE_STATUS.PENDING,
      attemptCount: 0,
      expiresAt,
      createdAt: now,
      updatedAt: now
    }).finishInitialization();
  }

  static rehydrate(props: RehydrateDeviceChallengeProps): DeviceChallenge {
    const challenge = new DeviceChallenge({
      id: DeviceChallengeId.rehydrate(props.id),
      userId: UserId.rehydrate(props.userId),
      nonce: Nonce.rehydrate(props.nonce),
      status: props.status,
      attemptCount: props.attemptCount,
      expiresAt: props.expiresAt,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt
    }, false);

    challenge.createdAt = props.createdAt;
    challenge.updatedAt = props.updatedAt;
    return challenge.finishInitialization();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isExhausted(): boolean {
    return this.attemptCount >= 3;
  }

  isPending(): boolean {
    return this.status === CHALLENGE_STATUS.PENDING;
  }

  incrementAttempt(): void {
    if (this.isExhausted()) {
      throw CHALLENGE_EXHAUSTED.create();
    }
    this.attemptCount++;
  }

  markAsUsed(): void {
    this.status = CHALLENGE_STATUS.USED;
  }

  markAsInvalid(): void {
    this.status = CHALLENGE_STATUS.INVALID;
  }

  validateForVerification(): void {
    if (!this.isPending()) {
      throw CHALLENGE_EXHAUSTED.create();
    }

    if (this.isExpired()) {
      throw CHALLENGE_EXPIRED.create();
    }
  }
}
