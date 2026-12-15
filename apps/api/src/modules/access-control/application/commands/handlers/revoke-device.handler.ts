import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";
import { RevokeDevicePolicy } from "@labgate/api/modules/access-control/application/policies/revoke-device.policy";
import {
  DEVICE_REPOSITORY,
  DEVICE_AUDIT_LOG_REPOSITORY,
  DEVICE_UNLOCK_REQUEST_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import type {
  DeviceRepository,
  DeviceAuditLogRepository,
  DeviceUnlockRequestRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  USER_REPOSITORY,
  type UserRepository
} from "@labgate/api/modules/identity/application/ports";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import {
  DeviceAuditLog,
  DeviceAuditEvent
} from "@labgate/api/modules/access-control/domain/entities/device-audit-log";
import { DeviceUnlockRequest } from "@labgate/api/modules/access-control/domain/entities/device-unlock-request";
import { DEVICE_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(RevokeDeviceCommand)
export class RevokeDeviceHandler implements ICommandHandler<RevokeDeviceCommand> {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,
    @Inject(DEVICE_AUDIT_LOG_REPOSITORY)
    private readonly deviceAuditLogs: DeviceAuditLogRepository,
    @Inject(DEVICE_UNLOCK_REQUEST_REPOSITORY)
    private readonly unlockRequests: DeviceUnlockRequestRepository,
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository
  ) {}

  @Authorize<RevokeDeviceCommand>(RevokeDevicePolicy)
  @Transactional(primaryDatabase)
  async execute(command: RevokeDeviceCommand) {
    const { deviceId, revokedBy } = command.payload;

    const device = await this.deviceRepository.findById(DeviceId.rehydrate(deviceId));

    if (!device) {
      throw DEVICE_NOT_FOUND.create();
    }

    device.revoke();

    await this.deviceRepository.save(device);

    // Log device revocation event
    const auditLog = DeviceAuditLog.create({
      deviceId: device.id,
      userId: device.userId,
      event: DeviceAuditEvent.REVOKED,
      performedBy: UserId.rehydrate(revokedBy), // Who revoked it
      metadata: {
        deviceStatus: device.status,
        revokedAt: device.revokedAt!.toISOString()
      }
    });

    await this.deviceAuditLogs.save(auditLog);

    // Lock the owner's device registration: revocation must not silently re-open
    // self re-registration. Runs in the same transaction as the revocation.
    const user = await this.users.findById(device.userId.toString());
    if (user) {
      user.blockDeviceRegistration();
      await this.users.save(user);
    }

    // Raise a pending unlock request for admins to action (idempotent per user)
    // const pendingRequest = await this.unlockRequests.findPendingByUserId(device.userId);
    // if (!pendingRequest) {
    //   await this.unlockRequests.save(
    //     DeviceUnlockRequest.create({ userId: device.userId })
    //   );
    // }

    return {
      id: device.id.toString(),
      status: device.status,
      revokedAt: device.revokedAt!.toISOString()
    };
  }
}
