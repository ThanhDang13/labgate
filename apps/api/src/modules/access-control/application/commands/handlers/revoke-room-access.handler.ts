import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeRoomAccessCommand } from "@labgate/api/modules/access-control/application/commands/revoke-room-access.command";
import { RevokeRoomAccessPolicy } from "@labgate/api/modules/access-control/application/policies/revoke-room-access.policy";
import { ROOM_ACCESS_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomAccessRepository } from "@labgate/api/modules/access-control/application/ports";
import { RoomAccessId } from "@labgate/api/modules/access-control/domain/value-objects/room-access-id";

@CommandHandler(RevokeRoomAccessCommand)
export class RevokeRoomAccessHandler implements ICommandHandler<RevokeRoomAccessCommand> {
  constructor(
    @Inject(ROOM_ACCESS_REPOSITORY)
    private readonly roomAccessRepository: RoomAccessRepository
  ) {}

  @Authorize<RevokeRoomAccessCommand>(RevokeRoomAccessPolicy)
  @Transactional(primaryDatabase)
  async execute(command: RevokeRoomAccessCommand) {
    const { roomAccessId } = command.payload;

    const access = await this.roomAccessRepository.findById(RoomAccessId.rehydrate(roomAccessId));

    if (access) {
      await this.roomAccessRepository.delete(access);
    }

    return {
      success: true
    };
  }
}
