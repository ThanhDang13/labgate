import { Injectable } from "@nestjs/common";
import { eq, and } from "drizzle-orm";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { DeviceChallenge } from "@labgate/api/modules/access-control/domain/entities";
import { DeviceChallengeRepository } from "@labgate/api/modules/access-control/application/ports";
import {
  UserId,
  DeviceChallengeId
} from "@labgate/api/modules/access-control/domain/value-objects";
import { CHALLENGE_STATUS } from "@labgate/shared";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleDeviceChallengeRepository implements DeviceChallengeRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(challenge: DeviceChallenge): Promise<void> {
    const challengeId = challenge.id.toString();

    await this.txHost.tx
      .insert(schemas.deviceChallenges)
      .values({
        id: challengeId,
        userId: challenge.userId.toString(),
        nonce: challenge.nonce.toString(),
        status: challenge.status,
        attemptCount: challenge.attemptCount,
        expiresAt: challenge.expiresAt.toISOString(),
        createdAt: challenge.createdAt.toISOString(),
        updatedAt: challenge.updatedAt.toISOString()
      })
      .onConflictDoUpdate({
        target: schemas.deviceChallenges.id,
        set: {
          status: challenge.status,
          attemptCount: challenge.attemptCount,
          updatedAt: challenge.updatedAt.toISOString()
        }
      });
  }

  async findById(id: DeviceChallengeId): Promise<DeviceChallenge | null> {
    const [row] = await this.txHost.tx
      .select()
      .from(schemas.deviceChallenges)
      .where(eq(schemas.deviceChallenges.id, id.toString()))
      .limit(1)
      .for("update");

    if (!row) return null;

    return DeviceChallenge.rehydrate({
      id: row.id,
      userId: row.userId,
      nonce: row.nonce,
      status: row.status,
      attemptCount: row.attemptCount,
      expiresAt: new Date(row.expiresAt),
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    });
  }

  async findPendingByUserId(userId: UserId): Promise<DeviceChallenge[]> {
    const rows = await this.txHost.tx.query.deviceChallenges.findMany({
      where: and(
        eq(schemas.deviceChallenges.userId, userId.toString()),
        eq(schemas.deviceChallenges.status, CHALLENGE_STATUS.PENDING)
      )
    });

    return rows.map((row) =>
      DeviceChallenge.rehydrate({
        id: row.id,
        userId: row.userId,
        nonce: row.nonce,
        status: row.status,
        attemptCount: row.attemptCount,
        expiresAt: new Date(row.expiresAt),
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt)
      })
    );
  }

  async invalidateAllPendingByUserId(userId: UserId): Promise<void> {
    await this.txHost.tx
      .update(schemas.deviceChallenges)
      .set({
        status: CHALLENGE_STATUS.INVALID,
        updatedAt: new Date().toISOString()
      })
      .where(
        and(
          eq(schemas.deviceChallenges.userId, userId.toString()),
          eq(schemas.deviceChallenges.status, CHALLENGE_STATUS.PENDING)
        )
      );
  }
}
