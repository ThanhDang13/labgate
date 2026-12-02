import { Injectable } from "@nestjs/common";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import { primaryDatabase, type PrimaryTransactionHost } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and } from "drizzle-orm";
import type { RoomManagerRepository } from "@labgate/api/modules/access-control/application/ports/room-manager-repository.port";
import { RoomManager } from "@labgate/api/modules/access-control/domain/entities/room-manager";
import type { RoomManagerId } from "@labgate/api/modules/access-control/domain/value-objects/room-manager-id";
import type { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import type { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

@Injectable()
export class DrizzleRoomManagerRepository implements RoomManagerRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(manager: RoomManager): Promise<void> {
    await this.txHost.tx
      .insert(schemas.roomManagers)
      .values({
        id: manager.id.toString(),
        instructorId: manager.instructorId.toString(),
        roomId: manager.roomId.toString(),
        assignedBy: manager.assignedBy.toString(),
        createdAt: manager.createdAt.toISOString(),
        updatedAt: manager.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.roomManagers.id,
        set: {
          updatedAt: manager.updatedAt.toISOString()
        }
      });
  }

  async findById(id: RoomManagerId): Promise<RoomManager | null> {
    const row = await this.txHost.tx.query.roomManagers.findFirst({
      where: eq(schemas.roomManagers.id, id.toString())
    });

    if (!row) return null;

    return RoomManager.rehydrate({
      id: row.id,
      instructorId: row.instructorId,
      roomId: row.roomId,
      assignedBy: row.assignedBy,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByRoomAndInstructor(roomId: RoomId, instructorId: UserId): Promise<RoomManager | null> {
    const row = await this.txHost.tx.query.roomManagers.findFirst({
      where: and(
        eq(schemas.roomManagers.roomId, roomId.toString()),
        eq(schemas.roomManagers.instructorId, instructorId.toString())
      )
    });

    if (!row) return null;

    return RoomManager.rehydrate({
      id: row.id,
      instructorId: row.instructorId,
      roomId: row.roomId,
      assignedBy: row.assignedBy,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async delete(manager: RoomManager): Promise<void> {
    await this.txHost.tx.delete(schemas.roomManagers).where(eq(schemas.roomManagers.id, manager.id.toString()));
  }
}
