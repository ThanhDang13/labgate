import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { ChangeRoomStatusCommand } from "@labgate/api/modules/access-control/application/commands/change-room-status.command";
import { ChangeRoomStatusPolicy } from "@labgate/api/modules/access-control/application/policies/change-room-status.policy";
import { ROOM_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomRepository } from "@labgate/api/modules/access-control/application/ports";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { ROOM_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";
import { ROOM_STATUS } from "@labgate/shared";

@CommandHandler(ChangeRoomStatusCommand)
export class ChangeRoomStatusHandler implements ICommandHandler<ChangeRoomStatusCommand> {
  constructor(
    @Inject(ROOM_REPOSITORY)
    private readonly roomRepository: RoomRepository
  ) {}

  @Authorize<ChangeRoomStatusCommand>(ChangeRoomStatusPolicy)
  @Transactional(primaryDatabase)
  async execute(command: ChangeRoomStatusCommand) {
    const { roomId, status } = command.payload;

    const room = await this.roomRepository.findById(RoomId.rehydrate(roomId));

    if (!room) {
      throw ROOM_NOT_FOUND.create();
    }

    switch (status) {
      case ROOM_STATUS.ACTIVE:
        room.activate();
        break;
      case ROOM_STATUS.INACTIVE:
        room.deactivate();
        break;
      case ROOM_STATUS.MAINTENANCE:
        room.setMaintenance();
        break;
    }

    await this.roomRepository.save(room);

    return {
      id: room.id.toString(),
      status: room.status,
      updatedAt: room.updatedAt.toISOString()
    };
  }
}
