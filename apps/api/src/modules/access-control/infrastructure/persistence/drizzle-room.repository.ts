import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { Room } from "@labgate/api/modules/access-control/domain/entities/room";
import { RoomRepository } from "@labgate/api/modules/access-control/application/ports/room-repository.port";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleRoomRepository implements RoomRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(room: Room): Promise<void> {
    await this.txHost.tx
      .insert(schemas.rooms)
      .values({
        id: room.id.toString(),
        name: room.name,
        building: room.building,
        floor: room.floor,
        requiresExplicitAccess: room.requiresExplicitAccess,
        operatingHoursStart: room.operatingHoursStart,
        operatingHoursEnd: room.operatingHoursEnd,
        status: room.status,
        createdAt: room.createdAt.toISOString(),
        updatedAt: room.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.rooms.id,
        set: {
          name: room.name,
          building: room.building,
          floor: room.floor,
          requiresExplicitAccess: room.requiresExplicitAccess,
          operatingHoursStart: room.operatingHoursStart,
          operatingHoursEnd: room.operatingHoursEnd,
          status: room.status,
          updatedAt: room.updatedAt.toISOString()
        }
      });
  }

  async findById(id: RoomId): Promise<Room | null> {
    const row = await this.txHost.tx.query.rooms.findFirst({
      where: eq(schemas.rooms.id, id.toString())
    });

    if (!row) return null;

    return Room.rehydrate({
      id: row.id,
      name: row.name,
      building: row.building,
      floor: row.floor,
      requiresExplicitAccess: row.requiresExplicitAccess,
      operatingHoursStart: row.operatingHoursStart,
      operatingHoursEnd: row.operatingHoursEnd,
      status: row.status,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }
}
