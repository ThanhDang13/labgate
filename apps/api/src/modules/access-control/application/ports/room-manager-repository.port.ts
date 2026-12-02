import type { RoomManager } from "@labgate/api/modules/access-control/domain/entities/room-manager";
import type { RoomManagerId } from "@labgate/api/modules/access-control/domain/value-objects/room-manager-id";
import type { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import type { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

export const ROOM_MANAGER_REPOSITORY = Symbol("ROOM_MANAGER_REPOSITORY");

export interface RoomManagerRepository {
  save(manager: RoomManager): Promise<void>;
  findById(id: RoomManagerId): Promise<RoomManager | null>;
  findByRoomAndInstructor(roomId: RoomId, instructorId: UserId): Promise<RoomManager | null>;
  delete(manager: RoomManager): Promise<void>;
}
