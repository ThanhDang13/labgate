import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeDeviceCommand } from "@labgate/api/modules/access-control/application/commands/revoke-device.command";
import { RevokeDevicePolicy } from "@labgate/api/modules/access-control/application/policies/revoke-device.policy";
import { DEVICE_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { DeviceRepository } from "@labgate/api/modules/access-control/application/ports";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { DEVICE_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(RevokeDeviceCommand)
export class RevokeDeviceHandler implements ICommandHandler<RevokeDeviceCommand> {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository
  ) {}

  @Authorize<RevokeDeviceCommand>(RevokeDevicePolicy)
  @Transactional(primaryDatabase)
  async execute(command: RevokeDeviceCommand) {
    const { deviceId } = command.payload;

    const device = await this.deviceRepository.findById(DeviceId.rehydrate(deviceId));

    if (!device) {
      throw DEVICE_NOT_FOUND.create();
    }

    device.revoke();

    await this.deviceRepository.save(device);

    return {
      id: device.id.toString(),
      status: device.status,
      revokedAt: device.revokedAt!.toISOString()
    };
  }
}
