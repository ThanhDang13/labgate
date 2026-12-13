import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { SelfRevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/self-revoke-device.command";
import { SelfRevokeDevicePolicy } from "@labgate/api/modules/access-control/application/policies/self-revoke-device.policy";
import {
  DEVICE_REPOSITORY,
  DEVICE_AUDIT_LOG_REPOSITORY,
  type DeviceRepository,
  type DeviceAuditLogRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  USER_REPOSITORY,
  type UserRepository
} from "@labgate/api/modules/identity/application/ports";
import {
  SIGNATURE_VERIFIER,
  type SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import {
  DeviceAuditLog,
  DeviceAuditEvent
} from "@labgate/api/modules/access-control/domain/entities/device-audit-log";
import { DeviceId, UserId } from "@labgate/api/modules/access-control/domain/value-objects";
import {
  DEVICE_NOT_FOUND,
  DEVICE_ALREADY_REVOKED,
  SELF_REVOKE_SIGNATURE_EXPIRED
} from "@labgate/api/modules/access-control/application/errors";
import { INVALID_SIGNATURE } from "@labgate/api/modules/access-control/domain/errors";

const SELF_REVOKE_SIGNATURE_WINDOW_MS = 5 * 60 * 1000; // ±5 minutes

@CommandHandler(SelfRevokeDeviceCommand)
export class SelfRevokeDeviceHandler implements ICommandHandler<SelfRevokeDeviceCommand> {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,
    @Inject(DEVICE_AUDIT_LOG_REPOSITORY)
    private readonly deviceAuditLogs: DeviceAuditLogRepository,
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    @Inject(SIGNATURE_VERIFIER)
    private readonly verifier: SignatureVerifier
  ) {}

  @Authorize<SelfRevokeDeviceCommand>(SelfRevokeDevicePolicy)
  @Transactional(primaryDatabase)
  async execute(command: SelfRevokeDeviceCommand) {
    const { userId, deviceId, timestamp, signature } = command.payload;

    const device = await this.deviceRepository.findById(DeviceId.rehydrate(deviceId));
    if (!device) {
      throw DEVICE_NOT_FOUND.create();
    }

    // Replay guard: only an ACTIVE device can be self-revoked, so a captured
    // signature cannot re-unlock registration after a successful revoke
    if (!device.isActive()) {
      throw DEVICE_ALREADY_REVOKED.create();
    }

    // Freshness: the client-signed timestamp must be present and recent
    const signedAt = new Date(timestamp);
    if (
      Number.isNaN(signedAt.getTime()) ||
      Math.abs(Date.now() - signedAt.getTime()) > SELF_REVOKE_SIGNATURE_WINDOW_MS
    ) {
      throw SELF_REVOKE_SIGNATURE_EXPIRED.create();
    }

    // Proof of possession: signature over `${deviceId}:${timestamp}` with the device key
    const message = `${deviceId}:${timestamp}`;
    const isValidSignature = await device.publicKey.verify(message, signature, this.verifier);
    if (!isValidSignature) {
      throw INVALID_SIGNATURE.create();
    }

    device.revoke();
    await this.deviceRepository.save(device);

    const auditLog = DeviceAuditLog.create({
      deviceId: device.id,
      userId: device.userId,
      event: DeviceAuditEvent.SELF_REVOKED,
      performedBy: UserId.rehydrate(userId),
      metadata: {
        deviceStatus: device.status,
        revokedAt: device.revokedAt!.toISOString(),
        signedTimestamp: timestamp,
        selfRevoked: true
      }
    });
    await this.deviceAuditLogs.save(auditLog);

    // Proof of possession unlocks registration directly: the holder of the device key
    // (the pass itself) may migrate it to a new device without admin approval
    const user = await this.users.findById(device.userId.toString());
    if (user) {
      user.allowDeviceRegistration();
      await this.users.save(user);
    }

    return {
      id: device.id.toString(),
      status: device.status,
      revokedAt: device.revokedAt!.toISOString()
    };
  }
}
