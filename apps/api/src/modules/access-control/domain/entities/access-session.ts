import { BaseEntity, Accessor } from "@yasa/ddd";
import { AccessSessionId } from "@labgate/api/modules/access-control/domain/value-objects/access-session-id";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { ReaderId } from "@labgate/api/modules/access-control/domain/value-objects/reader-id";
import { Nonce } from "@labgate/api/modules/access-control/domain/value-objects/nonce";
import { ACCESS_SESSION_STATUS, type AccessSessionStatus } from "@labgate/shared";
import { SESSION_DEVICE_ALREADY_ATTACHED } from "@labgate/api/modules/access-control/domain/errors";

interface AccessSessionProps {
  id: AccessSessionId;
  readerId: ReaderId | null;
  deviceId: DeviceId | null;
  roomId: RoomId;
  nonce: Nonce;
  timestamp: Date;
  status: AccessSessionStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateAccessSessionProps {
  readerId?: ReaderId | null;
  deviceId?: DeviceId | null;
  roomId: RoomId;
  nonce: Nonce;
  timestamp: Date;
  validitySeconds: number;
}

interface RehydrateAccessSessionProps {
  id: string;
  readerId: string | null;
  deviceId: string | null;
  roomId: string;
  nonce: string;
  timestamp: Date;
  status: AccessSessionStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class AccessSession extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: AccessSessionId;

  @Accessor({ readonly: true, allowUndefined: true })
  public readonly readerId!: ReaderId | null;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public deviceId!: DeviceId | null;

  @Accessor({ readonly: true })
  public readonly roomId!: RoomId;

  @Accessor({ readonly: true })
  public readonly nonce!: Nonce;

  @Accessor({ readonly: true })
  public readonly timestamp!: Date;

  @Accessor({ touchOnSet: true })
  public status!: AccessSessionStatus;

  @Accessor({ readonly: true })
  public readonly expiresAt!: Date;

  private constructor(props: AccessSessionProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.readerId = props.readerId;
    this.deviceId = props.deviceId;
    this.roomId = props.roomId;
    this.nonce = props.nonce;
    this.timestamp = props.timestamp;
    this.status = props.status;
    this.expiresAt = props.expiresAt;
  }

  static create(props: CreateAccessSessionProps): AccessSession {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + props.validitySeconds * 1000);

    return new AccessSession(
      {
        id: AccessSessionId.generate(),
        readerId: props.readerId ?? null,
        deviceId: props.deviceId ?? null,
        roomId: props.roomId,
        nonce: props.nonce,
        timestamp: props.timestamp,
        status: ACCESS_SESSION_STATUS.PENDING,
        expiresAt,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateAccessSessionProps): AccessSession {
    const session = new AccessSession(
      {
        id: AccessSessionId.rehydrate(props.id),
        readerId: props.readerId ? ReaderId.rehydrate(props.readerId) : null,
        deviceId: props.deviceId ? DeviceId.rehydrate(props.deviceId) : null,
        roomId: RoomId.rehydrate(props.roomId),
        nonce: Nonce.rehydrate(props.nonce),
        timestamp: props.timestamp,
        status: props.status,
        expiresAt: props.expiresAt,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    session.createdAt = props.createdAt;
    session.updatedAt = props.updatedAt;
    return session.finishInitialization();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isPending(): boolean {
    return this.status === ACCESS_SESSION_STATUS.PENDING;
  }

  markAsUsed(): void {
    this.status = ACCESS_SESSION_STATUS.USED;
  }

  markAsExpired(): void {
    this.status = ACCESS_SESSION_STATUS.EXPIRED;
  }

  isValid(): boolean {
    return this.isPending() && !this.isExpired();
  }

  attachDevice(deviceId: DeviceId): void {
    if (this.deviceId !== null) {
      throw SESSION_DEVICE_ALREADY_ATTACHED.create();
    }
    this.deviceId = deviceId;
  }
}
