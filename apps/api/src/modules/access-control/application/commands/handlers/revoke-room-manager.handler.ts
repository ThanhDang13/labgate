import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { RevokeRoomManagerCommand } from "@labgate/api/modules/access-control/application/commands/revoke-room-manager.command";
import { RevokeRoomManagerPolicy } from "@labgate/api/modules/access-control/application/policies/revoke-room-manager.policy";
import { ROOM_MANAGER_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomManagerRepository } from "@labgate/api/modules/access-control/application/ports";
import { RoomManagerId } from "@labgate/api/modules/access-control/domain/value-objects/room-manager-id";

@CommandHandler(RevokeRoomManagerCommand)
export class RevokeRoomManagerHandler implements ICommandHandler<RevokeRoomManagerCommand> {
  constructor(
    @Inject(ROOM_MANAGER_REPOSITORY)
    private readonly roomManagerRepository: RoomManagerRepository
  ) {}

  @Authorize<RevokeRoomManagerCommand>(RevokeRoomManagerPolicy)
  @Transactional(primaryDatabase)
  async execute(command: RevokeRoomManagerCommand) {
    const { roomManagerId } = command.payload;

    const manager = await this.roomManagerRepository.findById(RoomManagerId.rehydrate(roomManagerId));

    if (manager) {
      await this.roomManagerRepository.delete(manager);
    }

    return {
      success: true
    };
  }
}
