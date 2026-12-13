import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RequestDeviceUnlockCommand } from "@labgate/api/modules/access-control/application/commands/request-device-unlock.command";
import { RequestDeviceUnlockPolicy } from "@labgate/api/modules/access-control/application/policies/request-device-unlock.policy";
import {
  DEVICE_UNLOCK_REQUEST_REPOSITORY,
  type DeviceUnlockRequestRepository
} from "@labgate/api/modules/access-control/application/ports";
import { DeviceUnlockRequest } from "@labgate/api/modules/access-control/domain/entities";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects";

@CommandHandler(RequestDeviceUnlockCommand)
export class RequestDeviceUnlockHandler
  implements ICommandHandler<RequestDeviceUnlockCommand>
{
  constructor(
    @Inject(DEVICE_UNLOCK_REQUEST_REPOSITORY)
    private readonly unlockRequests: DeviceUnlockRequestRepository
  ) {}

  @Authorize<RequestDeviceUnlockCommand>(RequestDeviceUnlockPolicy)
  @Transactional(primaryDatabase)
  async execute(command: RequestDeviceUnlockCommand) {
    const { userId } = command.payload;
    const userIdVo = UserId.rehydrate(userId);

    // Idempotent: reuse the existing pending request instead of erroring;
    // backfill the reason if the caller supplies one and none is stored yet
    const existing = await this.unlockRequests.findPendingByUserId(userIdVo);
    if (existing) {
      if (!existing.reason && command.payload.reason) {
        existing.reason = command.payload.reason;
        await this.unlockRequests.save(existing);
      }

      return {
        requestId: existing.id.toString(),
        status: existing.status,
        createdAt: existing.requestedAt.toISOString(),
        message: "An unlock request is already pending review."
      };
    }

    const request = DeviceUnlockRequest.create({
      userId: userIdVo,
      reason: command.payload.reason ?? null
    });
    await this.unlockRequests.save(request);

    return {
      requestId: request.id.toString(),
      status: request.status,
      createdAt: request.requestedAt.toISOString(),
      message: "Unlock request submitted for admin review."
    };
  }
}
