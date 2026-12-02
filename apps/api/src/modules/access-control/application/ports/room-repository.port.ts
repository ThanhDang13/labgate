import { Room } from "@labgate/api/modules/access-control/domain/entities/room";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";

export const ROOM_REPOSITORY = Symbol("ROOM_REPOSITORY");

export interface RoomRepository {
  save(room: Room): Promise<void>;
  findById(id: RoomId): Promise<Room | null>;
}
