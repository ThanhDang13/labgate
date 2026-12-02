import { BaseEntity, Accessor } from "@yasa/ddd";
import { RoomManagerId } from "@labgate/api/modules/access-control/domain/value-objects/room-manager-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

interface RoomManagerProps {
  id: RoomManagerId;
  instructorId: UserId;
  roomId: RoomId;
  assignedBy: UserId;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateRoomManagerProps {
  instructorId: UserId;
  roomId: RoomId;
  assignedBy: UserId;
}

interface RehydrateRoomManagerProps {
  id: string;
  instructorId: string;
  roomId: string;
  assignedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class RoomManager extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: RoomManagerId;

  @Accessor({ readonly: true })
  public readonly instructorId!: UserId;

  @Accessor({ readonly: true })
  public readonly roomId!: RoomId;

  @Accessor({ readonly: true })
  public readonly assignedBy!: UserId;

  private constructor(props: RoomManagerProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.instructorId = props.instructorId;
    this.roomId = props.roomId;
    this.assignedBy = props.assignedBy;
  }

  static create(props: CreateRoomManagerProps): RoomManager {
    const now = new Date();

    return new RoomManager(
      {
        id: RoomManagerId.generate(),
        instructorId: props.instructorId,
        roomId: props.roomId,
        assignedBy: props.assignedBy,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateRoomManagerProps): RoomManager {
    const manager = new RoomManager(
      {
        id: RoomManagerId.rehydrate(props.id),
        instructorId: UserId.rehydrate(props.instructorId),
        roomId: RoomId.rehydrate(props.roomId),
        assignedBy: UserId.rehydrate(props.assignedBy),
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    manager.createdAt = props.createdAt;
    manager.updatedAt = props.updatedAt;
    return manager.finishInitialization();
  }
}
