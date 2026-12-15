import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { DEVICE_UNLOCK_REQUEST_STATUS } from "@labgate/shared";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RejectDeviceUnlockRequestCommand } from "@labgate/api/modules/access-control/application/commands/reject-device-unlock-request.command";
import { RejectDeviceUnlockRequestPolicy } from "@labgate/api/modules/access-control/application/policies/reject-device-unlock-request.policy";
import {
  DEVICE_UNLOCK_REQUEST_REPOSITORY,
  type DeviceUnlockRequestRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  DeviceUnlockRequestId,
  UserId
} from "@labgate/api/modules/access-control/domain/value-objects";
import { DEVICE_UNLOCK_REQUEST_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(RejectDeviceUnlockRequestCommand)
export class RejectDeviceUnlockRequestHandler implements ICommandHandler<RejectDeviceUnlockRequestCommand> {
  constructor(
    @Inject(DEVICE_UNLOCK_REQUEST_REPOSITORY)
    private readonly requests: DeviceUnlockRequestRepository
  ) {}

  @Authorize<RejectDeviceUnlockRequestCommand>(RejectDeviceUnlockRequestPolicy)
  @Transactional(primaryDatabase)
  async execute(command: RejectDeviceUnlockRequestCommand) {
    const { requestId, rejectedBy } = command.payload;
    const request = await this.requests.findById(DeviceUnlockRequestId.rehydrate(requestId));
    if (!request) throw DEVICE_UNLOCK_REQUEST_NOT_FOUND.create();

    const resolvedAt = request.reject(UserId.rehydrate(rejectedBy));
    await this.requests.save(request);
    return {
      id: request.id.toString(),
      userId: request.userId.toString(),
      status: DEVICE_UNLOCK_REQUEST_STATUS.REJECTED,
      resolvedAt: resolvedAt.toISOString()
    } as const;
  }
}
