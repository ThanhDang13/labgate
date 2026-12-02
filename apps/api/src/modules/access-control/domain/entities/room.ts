import { BaseEntity, Accessor } from "@yasa/ddd";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { ROOM_STATUS, type RoomStatus } from "@labgate/shared";

interface RoomProps {
  id: RoomId;
  name: string;
  building: string;
  floor: number;
  requiresExplicitAccess: boolean;
  operatingHoursStart: string | null; // "09:00"
  operatingHoursEnd: string | null; // "17:00"
  status: RoomStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateRoomProps {
  name: string;
  building: string;
  floor: number;
  requiresExplicitAccess: boolean;
  operatingHoursStart?: string | null;
  operatingHoursEnd?: string | null;
}

interface RehydrateRoomProps {
  id: string;
  name: string;
  building: string;
  floor: number;
  requiresExplicitAccess: boolean;
  operatingHoursStart: string | null;
  operatingHoursEnd: string | null;
  status: RoomStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class Room extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: RoomId;

  @Accessor({ touchOnSet: true })
  public name!: string;

  @Accessor({ touchOnSet: true })
  public building!: string;

  @Accessor({ touchOnSet: true })
  public floor!: number;

  @Accessor({ touchOnSet: true })
  public requiresExplicitAccess!: boolean;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public operatingHoursStart!: string | null;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public operatingHoursEnd!: string | null;

  @Accessor({ touchOnSet: true })
  public status!: RoomStatus;

  private constructor(props: RoomProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.name = props.name;
    this.building = props.building;
    this.floor = props.floor;
    this.requiresExplicitAccess = props.requiresExplicitAccess;
    this.operatingHoursStart = props.operatingHoursStart;
    this.operatingHoursEnd = props.operatingHoursEnd;
    this.status = props.status;
  }

  static create(props: CreateRoomProps): Room {
    const now = new Date();

    return new Room(
      {
        id: RoomId.generate(),
        name: props.name,
        building: props.building,
        floor: props.floor,
        requiresExplicitAccess: props.requiresExplicitAccess,
        operatingHoursStart: props.operatingHoursStart ?? null,
        operatingHoursEnd: props.operatingHoursEnd ?? null,
        status: ROOM_STATUS.ACTIVE,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateRoomProps): Room {
    const room = new Room(
      {
        id: RoomId.rehydrate(props.id),
        name: props.name,
        building: props.building,
        floor: props.floor,
        requiresExplicitAccess: props.requiresExplicitAccess,
        operatingHoursStart: props.operatingHoursStart,
        operatingHoursEnd: props.operatingHoursEnd,
        status: props.status,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    room.createdAt = props.createdAt;
    room.updatedAt = props.updatedAt;
    return room.finishInitialization();
  }

  isActive(): boolean {
    return this.status === ROOM_STATUS.ACTIVE;
  }

  isWithinOperatingHours(timestamp: Date = new Date()): boolean {
    if (!this.operatingHoursStart || !this.operatingHoursEnd) {
      return true; // No restrictions
    }

    const timeStr = timestamp.toTimeString().substring(0, 5); // "HH:MM"
    return timeStr >= this.operatingHoursStart && timeStr <= this.operatingHoursEnd;
  }

  deactivate(): void {
    this.status = ROOM_STATUS.INACTIVE;
  }

  setMaintenance(): void {
    this.status = ROOM_STATUS.MAINTENANCE;
  }

  activate(): void {
    this.status = ROOM_STATUS.ACTIVE;
  }
}
