import { BaseEntity, Accessor } from "@yasa/ddd";
import { RoomAccessId } from "@labgate/api/modules/access-control/domain/value-objects/room-access-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

interface RoomAccessProps {
  id: RoomAccessId;
  userId: UserId;
  roomId: RoomId;
  grantedBy: UserId;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateRoomAccessProps {
  userId: UserId;
  roomId: RoomId;
  grantedBy: UserId;
  expiresAt?: Date | null;
}

interface RehydrateRoomAccessProps {
  id: string;
  userId: string;
  roomId: string;
  grantedBy: string;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RoomAccess extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: RoomAccessId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly roomId!: RoomId;

  @Accessor({ readonly: true })
  public readonly grantedBy!: UserId;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public expiresAt!: Date | null;

  private constructor(props: RoomAccessProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.roomId = props.roomId;
    this.grantedBy = props.grantedBy;
    this.expiresAt = props.expiresAt;
  }

  static create(props: CreateRoomAccessProps): RoomAccess {
    const now = new Date();

    return new RoomAccess(
      {
        id: RoomAccessId.generate(),
        userId: props.userId,
        roomId: props.roomId,
        grantedBy: props.grantedBy,
        expiresAt: props.expiresAt ?? null,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateRoomAccessProps): RoomAccess {
    const access = new RoomAccess(
      {
        id: RoomAccessId.rehydrate(props.id),
        userId: UserId.rehydrate(props.userId),
        roomId: RoomId.rehydrate(props.roomId),
        grantedBy: UserId.rehydrate(props.grantedBy),
        expiresAt: props.expiresAt,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    access.createdAt = props.createdAt;
    access.updatedAt = props.updatedAt;
    return access.finishInitialization();
  }

  isExpired(): boolean {
    if (!this.expiresAt) {
      return false; // No expiry
    }
    return new Date() > this.expiresAt;
  }

  isValid(): boolean {
    return !this.isExpired();
  }
}
