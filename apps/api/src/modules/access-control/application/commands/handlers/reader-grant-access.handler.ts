import { CommandHandler, ICommandHandler, CommandBus } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Transactional } from "@yasa/nest-drizzle";
import { ContextStore, type PolicyContext } from "@yasa/nest-policy";
import { POLICY_DENIED } from "@yasa/dsl-policy";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { ReaderGrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/reader-grant-access.command";
import { InternalGrantAccessCommand } from "@labgate/api/modules/access-control/application/commands/internal-grant-access.command";
import {
  READER_REPOSITORY,
  DEVICE_REPOSITORY,
  ACCESS_SESSION_REPOSITORY,
  ACCESS_LOG_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import type {
  ReaderRepository,
  DeviceRepository,
  AccessSessionRepository,
  AccessLogRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  SIGNATURE_VERIFIER,
  type SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import {
  PublicKey,
  DeviceId,
  AccessSessionId,
  Nonce,
  RoomId,
  UserId
} from "@labgate/api/modules/access-control/domain/value-objects";
import {
  READER_NOT_FOUND,
  DEVICE_NOT_FOUND,
  SESSION_EXPIRED,
  INVALID_PAYLOAD
} from "@labgate/api/modules/access-control/application/errors";
import { INVALID_SIGNATURE } from "@labgate/api/modules/access-control/domain/errors";
import { AccessLog } from "@labgate/api/modules/access-control/domain/entities/access-log";
import { resolveAccessDenial } from "@labgate/api/modules/access-control/application/policies/access-denial-codes";
import { READER_POLICY_DENIED } from "@labgate/api/modules/access-control/infrastructure/logs/reader-policy-denied.log";
import { ACCESS_DECISION } from "@labgate/shared";
import { Database } from "@yasa/nest-drizzle";
import { eq } from "drizzle-orm";
import { type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";

@CommandHandler(ReaderGrantAccessCommand)
export class ReaderGrantAccessHandler implements ICommandHandler<ReaderGrantAccessCommand> {
  constructor(
    @Inject(READER_REPOSITORY)
    private readonly readerRepository: ReaderRepository,
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,
    @Inject(ACCESS_SESSION_REPOSITORY)
    private readonly sessionRepository: AccessSessionRepository,
    @Inject(ACCESS_LOG_REPOSITORY)
    private readonly accessLogRepository: AccessLogRepository,
    @Inject(SIGNATURE_VERIFIER)
    private readonly verifier: SignatureVerifier,
    @Database(primaryDatabase)
    private readonly db: DrizzleDatabase,
    private readonly commandBus: CommandBus,
    @ContextStore()
    private readonly policyContext: PolicyContext
  ) {}

  @Transactional(primaryDatabase)
  async execute(command: ReaderGrantAccessCommand) {
    const {
      sessionId,
      nonce,
      publicKey,
      roomId,
      deviceId,
      deviceSignature,
      readerSignature,
      timestamp
    } = command.payload;

    // 1. Verify reader signature
    const reader = await this.readerRepository.findByPublicKey(PublicKey.rehydrate(publicKey));
    if (!reader || !reader.isActive()) {
      throw READER_NOT_FOUND.create();
    }

    const readerMessage = `${sessionId}:${nonce}:${deviceId}:${timestamp}`;
    const isValidReaderSignature = await reader.publicKey.verify(
      readerMessage,
      readerSignature,
      this.verifier
    );

    if (!isValidReaderSignature) {
      throw INVALID_SIGNATURE.create();
    }

    // 2. Verify device signature (ONLY NONCE)
    const device = await this.deviceRepository.findById(DeviceId.rehydrate(deviceId));
    if (!device || !device.isActive()) {
      throw DEVICE_NOT_FOUND.create();
    }

    const deviceMessage = nonce; // Device signs ONLY nonce
    const isValidDeviceSignature = await device.publicKey.verify(
      deviceMessage,
      deviceSignature,
      this.verifier
    );

    if (!isValidDeviceSignature) {
      throw INVALID_SIGNATURE.create();
    }

    // 3. Validate session
    const session = await this.sessionRepository.findById(AccessSessionId.rehydrate(sessionId));
    if (!session || !session.isValid()) {
      throw SESSION_EXPIRED.create();
    }

    if (!session.roomId.equals(RoomId.rehydrate(roomId))) {
      throw INVALID_PAYLOAD.create();
    }

    // Verify nonce matches
    if (session.nonce.toString() !== nonce) {
      throw INVALID_SIGNATURE.create();
    }

    // Attach device to session if not already attached
    if (session.deviceId === null) {
      session.attachDevice(device.id);
      await this.sessionRepository.save(session);
    }

    // 4. Load user identity
    const userRow = await this.db.query.users.findFirst({
      where: eq(schemas.users.id, device.userId.toString()),
      columns: {
        id: true,
        role: true
      }
    });

    if (!userRow) {
      throw DEVICE_NOT_FOUND.create();
    }

    // 5. Run internal command with user context
    try {
      return await this.policyContext
        .from({
          kind: "http",
          raw: {
            user: {
              id: userRow.id,
              roles: [userRow.role]
            }
          } as any
        })
        .run(() =>
          this.commandBus.execute(
            new InternalGrantAccessCommand({
              userId: userRow.id,
              deviceId: device.id.toString(),
              roomId,
              sessionId,
              timestamp
            })
          )
        );
    } catch (error) {
      // Policy denied - mark session as used and log the denied access attempt
      if (POLICY_DENIED.is(error)) {
        // Mark session as used to prevent replay
        session.markAsUsed();
        await this.sessionRepository.save(session);

        const denial = resolveAccessDenial(error.params.reasonCode);
        const deniedLog = AccessLog.create({
          deviceId: device.id,
          userId: UserId.rehydrate(userRow.id),
          roomId: RoomId.rehydrate(roomId),
          decision: ACCESS_DECISION.DENIED,
          ...denial
        });

        await this.accessLogRepository.save(deniedLog);
        READER_POLICY_DENIED.log({
          accessLogId: deniedLog.id.toString(),
          policyName: error.params.policyName,
          policyReason: error.params.reason,
          failedRules: error.params.failedRules,
          reasonCode: denial.reasonCode
        });

        // Return denial response instead of throwing
        return {
          decision: ACCESS_DECISION.DENIED,
          reason: deniedLog.reason,
          accessLogId: deniedLog.id.toString()
        };
      }

      throw error;
    }
  }
}
