import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { ApproveDeviceUnlockRequestCommand } from "@labgate/api/modules/access-control/application/commands/approve-device-unlock-request.command";
import { ApproveDeviceUnlockRequestPolicy } from "@labgate/api/modules/access-control/application/policies/approve-device-unlock-request.policy";
import {
  DEVICE_UNLOCK_REQUEST_REPOSITORY,
  type DeviceUnlockRequestRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  USER_REPOSITORY,
  type UserRepository
} from "@labgate/api/modules/identity/application/ports";
import { DeviceUnlockRequestId, UserId } from "@labgate/api/modules/access-control/domain/value-objects";
import { DEVICE_UNLOCK_REQUEST_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";
import { DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED } from "@labgate/api/modules/access-control/domain/errors";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";

@CommandHandler(ApproveDeviceUnlockRequestCommand)
export class ApproveDeviceUnlockRequestHandler
  implements ICommandHandler<ApproveDeviceUnlockRequestCommand>
{
  constructor(
    @Inject(DEVICE_UNLOCK_REQUEST_REPOSITORY)
    private readonly unlockRequests: DeviceUnlockRequestRepository,
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository
  ) {}

  @Authorize<ApproveDeviceUnlockRequestCommand>(ApproveDeviceUnlockRequestPolicy)
  @Transactional(primaryDatabase)
  async execute(command: ApproveDeviceUnlockRequestCommand) {
    const { requestId, approvedBy } = command.payload;

    const request = await this.unlockRequests.findById(
      DeviceUnlockRequestId.rehydrate(requestId)
    );

    if (!request) {
      throw DEVICE_UNLOCK_REQUEST_NOT_FOUND.create();
    }

    if (!request.isPending()) {
      throw DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED.create();
    }

    request.approve(UserId.rehydrate(approvedBy));
    await this.unlockRequests.save(request);

    // Clear the registration lock so the next register succeeds
    const user = await this.users.findById(request.userId.toString());
    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    user.allowDeviceRegistration();
    await this.users.save(user);

    return {
      id: request.id.toString(),
      userId: request.userId.toString(),
      status: request.status,
      resolvedAt: request.resolvedAt!.toISOString()
    };
  }
}
