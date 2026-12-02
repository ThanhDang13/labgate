import { Reader } from "@labgate/api/modules/access-control/domain/entities";
import { ReaderId, RoomId, PublicKey } from "@labgate/api/modules/access-control/domain/value-objects";

export const READER_REPOSITORY = Symbol("READER_REPOSITORY");

export interface ReaderRepository {
  save(reader: Reader): Promise<void>;
  findById(id: ReaderId): Promise<Reader | null>;
  findByPublicKey(publicKey: PublicKey): Promise<Reader | null>;
  findByRoomId(roomId: RoomId): Promise<Reader[]>;
  delete(id: ReaderId): Promise<void>;
}
