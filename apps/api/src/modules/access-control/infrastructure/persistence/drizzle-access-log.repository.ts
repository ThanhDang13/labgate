import { Injectable } from "@nestjs/common";
import { DatabaseTransaction } from "@yasa/nest-drizzle";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { AccessLog } from "@labgate/api/modules/access-control/domain/entities/access-log";
import { AccessLogRepository } from "@labgate/api/modules/access-control/application/ports/access-log-repository.port";
import {
  primaryDatabase,
  type PrimaryTransactionHost
} from "@labgate/api/integrations/database/database.config";

@Injectable()
export class DrizzleAccessLogRepository implements AccessLogRepository {
  constructor(
    @DatabaseTransaction(primaryDatabase)
    private readonly txHost: PrimaryTransactionHost
  ) {}

  async save(log: AccessLog): Promise<void> {
    await this.txHost.tx.insert(schemas.accessLogs).values({
      id: log.id.toString(),
      deviceId: log.deviceId.toString(),
      userId: log.userId.toString(),
      roomId: log.roomId.toString(),
      decision: log.decision,
      reason: log.reason,
      reasonCode: log.reasonCode,
      timestamp: log.timestamp.toISOString(),
      createdAt: log.createdAt.toISOString(),
      updatedAt: log.updatedAt.toISOString()
    });
  }
}
