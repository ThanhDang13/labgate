import type { RoomAccess } from "@labgate/api/modules/access-control/domain/entities/room-access";
import type { RoomAccessId } from "@labgate/api/modules/access-control/domain/value-objects/room-access-id";
import type { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import type { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

export const ROOM_ACCESS_REPOSITORY = Symbol("ROOM_ACCESS_REPOSITORY");

export interface RoomAccessRepository {
  save(access: RoomAccess): Promise<void>;
  findById(id: RoomAccessId): Promise<RoomAccess | null>;
  findByRoomAndUser(roomId: RoomId, userId: UserId): Promise<RoomAccess | null>;
  delete(access: RoomAccess): Promise<void>;
}
