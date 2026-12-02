import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { InternalGrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/internal-grant-access.command";
import { InternalGrantAccessPolicy } from "@labgate/api/modules/access-control/application/policies/internal-grant-access.policy";
import {
  ACCESS_SESSION_REPOSITORY,
  ACCESS_LOG_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import type {
  AccessSessionRepository,
  AccessLogRepository
} from "@labgate/api/modules/access-control/application/ports";
import { AccessSessionId, DeviceId, RoomId, UserId } from "@labgate/api/modules/access-control/domain/value-objects";
import { AccessLog } from "@labgate/api/modules/access-control/domain/entities/access-log";
import { ACCESS_DECISION } from "@labgate/shared";
import { SESSION_EXPIRED, SESSION_ALREADY_USED } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(InternalGrantAccessCommand)
export class InternalGrantAccessHandler implements ICommandHandler<InternalGrantAccessCommand> {
  constructor(
    @Inject(ACCESS_SESSION_REPOSITORY)
    private readonly sessionRepository: AccessSessionRepository,
    @Inject(ACCESS_LOG_REPOSITORY)
    private readonly accessLogRepository: AccessLogRepository
  ) {}

  @Authorize<InternalGrantAccessCommand>(InternalGrantAccessPolicy)
  @Transactional(primaryDatabase)
  async execute(command: InternalGrantAccessCommand) {
    const { userId, deviceId, roomId, sessionId, timestamp } = command.payload;

    const session = await this.sessionRepository.findById(AccessSessionId.rehydrate(sessionId));

    if (!session) {
      throw SESSION_EXPIRED.create();
    }

    if (!session.isValid()) {
      if (session.isExpired()) {
        throw SESSION_EXPIRED.create();
      }
      throw SESSION_ALREADY_USED.create();
    }

    session.markAsUsed();
    await this.sessionRepository.save(session);

    const successLog = AccessLog.create({
      deviceId: DeviceId.rehydrate(deviceId),
      userId: UserId.rehydrate(userId),
      roomId: RoomId.rehydrate(roomId),
      decision: ACCESS_DECISION.GRANTED,
      reason: null
    });

    await this.accessLogRepository.save(successLog);

    return {
      decision: ACCESS_DECISION.GRANTED,
      reason: null,
      accessLogId: successLog.id.toString()
    };
  }
}
