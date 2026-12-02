import { BaseEntity, Accessor } from "@yasa/ddd";
import { ReaderId } from "@labgate/api/modules/access-control/domain/value-objects/reader-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { PublicKey } from "@labgate/api/modules/access-control/domain/value-objects/public-key";
import { DEVICE_STATUS, type DeviceStatus } from "@labgate/shared";

interface ReaderProps {
  id: ReaderId;
  publicKey: PublicKey;
  roomId: RoomId;
  status: DeviceStatus;
  description: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateReaderProps {
  publicKey: PublicKey;
  roomId: RoomId;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
}

interface RehydrateReaderProps {
  id: string;
  publicKey: string;
  roomId: string;
  status: DeviceStatus;
  description: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Reader extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: ReaderId;

  @Accessor({ readonly: true })
  public readonly publicKey!: PublicKey;

  @Accessor({ touchOnSet: true })
  public roomId!: RoomId;

  @Accessor({ touchOnSet: true })
  public status!: DeviceStatus;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public description!: string | null;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public metadata!: Record<string, unknown> | null;

  private constructor(props: ReaderProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.publicKey = props.publicKey;
    this.roomId = props.roomId;
    this.status = props.status;
    this.description = props.description;
    this.metadata = props.metadata;
  }

  static create(props: CreateReaderProps): Reader {
    const now = new Date();

    return new Reader({
      id: ReaderId.generate(),
      publicKey: props.publicKey,
      roomId: props.roomId,
      status: DEVICE_STATUS.ACTIVE,
      description: props.description ?? null,
      metadata: props.metadata ?? null,
      createdAt: now,
      updatedAt: now
    }).finishInitialization();
  }

  static rehydrate(props: RehydrateReaderProps): Reader {
    const reader = new Reader({
      id: ReaderId.rehydrate(props.id),
      publicKey: PublicKey.rehydrate(props.publicKey),
      roomId: RoomId.rehydrate(props.roomId),
      status: props.status,
      description: props.description,
      metadata: props.metadata,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt
    }, false);

    reader.createdAt = props.createdAt;
    reader.updatedAt = props.updatedAt;
    return reader.finishInitialization();
  }

  isActive(): boolean {
    return this.status === DEVICE_STATUS.ACTIVE;
  }

  revoke(): void {
    if (this.status === DEVICE_STATUS.REVOKED) {
      return;
    }
    this.status = DEVICE_STATUS.REVOKED;
  }

  updateRoom(roomId: RoomId): void {
    this.roomId = roomId;
  }

  updateDescription(description: string | null): void {
    this.description = description;
  }

  updateMetadata(metadata: Record<string, unknown> | null): void {
    this.metadata = metadata;
  }
}
