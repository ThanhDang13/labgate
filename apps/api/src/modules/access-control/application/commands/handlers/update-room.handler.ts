import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { UpdateRoomCommand } from "@labgate/api/modules/access-control/application/commands/update-room.command";
import { UpdateRoomPolicy } from "@labgate/api/modules/access-control/application/policies/update-room.policy";
import { ROOM_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomRepository } from "@labgate/api/modules/access-control/application/ports";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { ROOM_NOT_FOUND } from "@labgate/api/modules/access-control/application/errors";

@CommandHandler(UpdateRoomCommand)
export class UpdateRoomHandler implements ICommandHandler<UpdateRoomCommand> {
  constructor(
    @Inject(ROOM_REPOSITORY)
    private readonly roomRepository: RoomRepository
  ) {}

  @Authorize<UpdateRoomCommand>(UpdateRoomPolicy)
  @Transactional(primaryDatabase)
  async execute(command: UpdateRoomCommand) {
    const { roomId, ...updates } = command.payload;

    const room = await this.roomRepository.findById(RoomId.rehydrate(roomId));

    if (!room) {
      throw ROOM_NOT_FOUND.create();
    }

    if (updates.name !== undefined) room.name = updates.name;
    if (updates.building !== undefined) room.building = updates.building;
    if (updates.floor !== undefined) room.floor = updates.floor;
    if (updates.operatingHoursStart !== undefined) {
      room.operatingHoursStart = updates.operatingHoursStart;
    }
    if (updates.operatingHoursEnd !== undefined) {
      room.operatingHoursEnd = updates.operatingHoursEnd;
    }
    if (updates.requiresExplicitAccess !== undefined) {
      room.requiresExplicitAccess = updates.requiresExplicitAccess;
    }

    await this.roomRepository.save(room);

    return {
      id: room.id.toString(),
      name: room.name,
      building: room.building,
      floor: room.floor,
      status: room.status,
      updatedAt: room.updatedAt.toISOString()
    };
  }
}
