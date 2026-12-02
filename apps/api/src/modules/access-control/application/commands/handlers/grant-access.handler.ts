import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { Authorize } from "@yasa/nest-policy";
import {
  DEVICE_REPOSITORY,
  type DeviceRepository,
  ACCESS_SESSION_REPOSITORY,
  type AccessSessionRepository,
  ACCESS_LOG_REPOSITORY,
  type AccessLogRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  SIGNATURE_VERIFIER,
  type SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import { GrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/grant-access.command";
import { GrantAccessPolicy } from "@labgate/api/modules/access-control/application/policies/grant-access.policy";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { Nonce } from "@labgate/api/modules/access-control/domain/value-objects/nonce";
import { AccessSession } from "@labgate/api/modules/access-control/domain/entities/access-session";
import { AccessLog } from "@labgate/api/modules/access-control/domain/entities/access-log";
import { ACCESS_DECISION } from "@labgate/shared";
import { INVALID_SIGNATURE } from "@labgate/api/modules/access-control/domain/errors";
import {
  DEVICE_NOT_FOUND,
  SESSION_ALREADY_USED,
  SESSION_EXPIRED
} from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(GrantAccessCommand)
export class GrantAccessHandler implements ICommandHandler<GrantAccessCommand> {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,
    @Inject(ACCESS_SESSION_REPOSITORY)
    private readonly accessSessionRepository: AccessSessionRepository,
    @Inject(ACCESS_LOG_REPOSITORY)
    private readonly accessLogRepository: AccessLogRepository,
    @Inject(SIGNATURE_VERIFIER)
    private readonly verifier: SignatureVerifier
  ) {}

  @Authorize<GrantAccessCommand>(GrantAccessPolicy)
  @Transactional(primaryDatabase)
  async execute(command: GrantAccessCommand) {
    const { deviceId, roomId, nonce, timestamp, signature } = command.payload;

    // Load device
    const device = await this.deviceRepository.findById(DeviceId.rehydrate(deviceId));
    if (!device) {
      throw DEVICE_NOT_FOUND.create();
    }

    // Check or create session
    const nonceVO = Nonce.rehydrate(nonce);
    let session = await this.accessSessionRepository.findByNonce(nonceVO);

    const timestampDate = new Date(timestamp);

    if (!session) {
      // Create new session
      session = AccessSession.create({
        deviceId: device.id,
        roomId: RoomId.rehydrate(roomId),
        nonce: nonceVO,
        timestamp: timestampDate,
        validitySeconds: 30 // 30-second window
      });
    }

    // Validate session
    if (!session.isValid()) {
      if (session.isExpired()) {
        throw SESSION_EXPIRED.create();
      }
      throw SESSION_ALREADY_USED.create();
    }

    // Verify signature: session binding = nonce:timestamp:roomId:deviceId
    const message = `${nonce}:${timestamp}:${roomId}:${deviceId}`;
    const isValidSignature = await device.publicKey.verify(message, signature, this.verifier);

    if (!isValidSignature) {
      // Log denial
      const denialLog = AccessLog.create({
        deviceId: device.id,
        userId: device.userId,
        roomId: RoomId.rehydrate(roomId),
        decision: ACCESS_DECISION.DENIED,
        reason: "Invalid signature"
      });
      await this.accessLogRepository.save(denialLog);

      throw INVALID_SIGNATURE.create();
    }

    // Mark session as used
    session.markAsUsed();
    await this.accessSessionRepository.save(session);

    // Log success
    const successLog = AccessLog.create({
      deviceId: device.id,
      userId: device.userId,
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
