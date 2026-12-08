import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";
import { RevokeDevicePolicy } from "@labgate/api/modules/access-control/application/policies/revoke-device.policy";
import { DEVICE_REPOSITORY, DEVICE_AUDIT_LOG_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { DeviceRepository, DeviceAuditLogRepository } from "@labgate/api/modules/access-control/application/ports";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { DeviceAuditLog, DeviceAuditEvent } from "@labgate/api/modules/access-control/domain/entities/device-audit-log";
import { DEVICE_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(RevokeDeviceCommand)
export class RevokeDeviceHandler implements ICommandHandler<RevokeDeviceCommand> {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,
    @Inject(DEVICE_AUDIT_LOG_REPOSITORY)
    private readonly deviceAuditLogs: DeviceAuditLogRepository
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
      performedBy: UserId.rehydrate(revokedBy),  // Who revoked it
      metadata: {
        deviceStatus: device.status,
        revokedAt: device.revokedAt!.toISOString()
      }
    });

    await this.deviceAuditLogs.save(auditLog);

    return {
      id: device.id.toString(),
      status: device.status,
      revokedAt: device.revokedAt!.toISOString()
    };
  }
}
