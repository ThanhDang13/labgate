import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { Reader } from "@labgate/api/modules/access-control/domain/entities";
import { ReaderRepository } from "@labgate/api/modules/access-control/application/ports";
import { ReaderId, RoomId, PublicKey } from "@labgate/api/modules/access-control/domain/value-objects";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleReaderRepository implements ReaderRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(reader: Reader): Promise<void> {
    const readerId = reader.id.toString();

    await this.txHost.tx
      .insert(schemas.readers)
      .values({
        id: readerId,
        publicKey: reader.publicKey.toString(),
        roomId: reader.roomId.toString(),
        status: reader.status,
        description: reader.description,
        metadata: reader.metadata,
        createdAt: reader.createdAt.toISOString(),
        updatedAt: reader.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.readers.id,
        set: {
          roomId: reader.roomId.toString(),
          status: reader.status,
          description: reader.description,
          metadata: reader.metadata,
          updatedAt: reader.updatedAt.toISOString()
        }
      });
  }

  async findById(id: ReaderId): Promise<Reader | null> {
    const row = await this.txHost.tx.query.readers.findFirst({
      where: eq(schemas.readers.id, id.toString())
    });

    if (!row) return null;

    return Reader.rehydrate({
      id: row.id,
      publicKey: row.publicKey,
      roomId: row.roomId,
      status: row.status,
      description: row.description,
      metadata: row.metadata as Record<string, unknown> | null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByPublicKey(publicKey: PublicKey): Promise<Reader | null> {
    const row = await this.txHost.tx.query.readers.findFirst({
      where: eq(schemas.readers.publicKey, publicKey.toString())
    });

    if (!row) return null;

    return Reader.rehydrate({
      id: row.id,
      publicKey: row.publicKey,
      roomId: row.roomId,
      status: row.status,
      description: row.description,
      metadata: row.metadata as Record<string, unknown> | null,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByRoomId(roomId: RoomId): Promise<Reader[]> {
    const rows = await this.txHost.tx.query.readers.findMany({
      where: eq(schemas.readers.roomId, roomId.toString())
    });

    return rows.map((row) =>
      Reader.rehydrate({
        id: row.id,
        publicKey: row.publicKey,
        roomId: row.roomId,
        status: row.status,
        description: row.description,
        metadata: row.metadata as Record<string, unknown> | null,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt)
      })
    );
  }

  async delete(id: ReaderId): Promise<void> {
    await this.txHost.tx
      .delete(schemas.readers)
      .where(eq(schemas.readers.id, id.toString()));
  }
}
