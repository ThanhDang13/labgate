import { Injectable } from "@nestjs/common";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import { primaryDatabase, type PrimaryTransactionHost } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and } from "drizzle-orm";
import type { RoomAccessRepository } from "@labgate/api/modules/access-control/application/ports/room-access-repository.port";
import { RoomAccess } from "@labgate/api/modules/access-control/domain/entities/room-access";
import type { RoomAccessId } from "@labgate/api/modules/access-control/domain/value-objects/room-access-id";
import type { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import type { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

@Injectable()
export class DrizzleRoomAccessRepository implements RoomAccessRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(access: RoomAccess): Promise<void> {
    await this.txHost.tx
      .insert(schemas.roomAccess)
      .values({
        id: access.id.toString(),
        userId: access.userId.toString(),
        roomId: access.roomId.toString(),
        grantedBy: access.grantedBy.toString(),
        expiresAt: access.expiresAt?.toISOString(),
        createdAt: access.createdAt.toISOString(),
        updatedAt: access.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.roomAccess.id,
        set: {
          expiresAt: access.expiresAt?.toISOString(),
          updatedAt: access.updatedAt.toISOString()
        }
      });
  }

  async findById(id: RoomAccessId): Promise<RoomAccess | null> {
    const row = await this.txHost.tx.query.roomAccess.findFirst({
      where: eq(schemas.roomAccess.id, id.toString())
    });

    if (!row) return null;

    return RoomAccess.rehydrate({
      id: row.id,
      userId: row.userId,
      roomId: row.roomId,
      grantedBy: row.grantedBy,
      expiresAt: row.expiresAt ? new Date(row.expiresAt) : null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByRoomAndUser(roomId: RoomId, userId: UserId): Promise<RoomAccess | null> {
    const row = await this.txHost.tx.query.roomAccess.findFirst({
      where: and(
        eq(schemas.roomAccess.roomId, roomId.toString()),
        eq(schemas.roomAccess.userId, userId.toString())
      )
    });

    if (!row) return null;

    return RoomAccess.rehydrate({
      id: row.id,
      userId: row.userId,
      roomId: row.roomId,
      grantedBy: row.grantedBy,
      expiresAt: row.expiresAt ? new Date(row.expiresAt) : null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async delete(access: RoomAccess): Promise<void> {
    await this.txHost.tx.delete(schemas.roomAccess).where(eq(schemas.roomAccess.id, access.id.toString()));
  }
}
