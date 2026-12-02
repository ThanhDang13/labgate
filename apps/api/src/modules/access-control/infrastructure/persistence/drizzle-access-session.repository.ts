import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { AccessSession } from "@labgate/api/modules/access-control/domain/entities/access-session";
import { AccessSessionRepository } from "@labgate/api/modules/access-control/application/ports/access-session-repository.port";
import { AccessSessionId } from "@labgate/api/modules/access-control/domain/value-objects/access-session-id";
import { Nonce } from "@labgate/api/modules/access-control/domain/value-objects/nonce";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleAccessSessionRepository implements AccessSessionRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(session: AccessSession): Promise<void> {
    await this.txHost.tx
      .insert(schemas.accessSessions)
      .values({
        id: session.id.toString(),
        readerId: session.readerId?.toString(),
        deviceId: session.deviceId?.toString(),
        roomId: session.roomId.toString(),
        nonce: session.nonce.toString(),
        timestamp: session.timestamp.toISOString(),
        status: session.status,
        expiresAt: session.expiresAt.toISOString(),
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.accessSessions.id,
        set: {
          deviceId: session.deviceId?.toString(),
          status: session.status,
          updatedAt: session.updatedAt.toISOString()
        }
      });
  }

  async findById(id: AccessSessionId): Promise<AccessSession | null> {
    const row = await this.txHost.tx.query.accessSessions.findFirst({
      where: eq(schemas.accessSessions.id, id.toString())
    });

    if (!row) return null;

    return AccessSession.rehydrate({
      id: row.id,
      readerId: row.readerId,
      deviceId: row.deviceId,
      roomId: row.roomId,
      nonce: row.nonce,
      timestamp: new Date(row.timestamp),
      status: row.status,
      expiresAt: new Date(row.expiresAt),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findByNonce(nonce: Nonce): Promise<AccessSession | null> {
    const row = await this.txHost.tx.query.accessSessions.findFirst({
      where: eq(schemas.accessSessions.nonce, nonce.toString())
    });

    if (!row) return null;

    return AccessSession.rehydrate({
      id: row.id,
      readerId: row.readerId,
      deviceId: row.deviceId,
      roomId: row.roomId,
      nonce: row.nonce,
      timestamp: new Date(row.timestamp),
      status: row.status,
      expiresAt: new Date(row.expiresAt),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }
}
