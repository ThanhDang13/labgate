import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { CreateRoomCommand } from "@labgate/api/modules/access-control/application/commands/create-room.command";
import { CreateRoomPolicy } from "@labgate/api/modules/access-control/application/policies/create-room.policy";
import { ROOM_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomRepository } from "@labgate/api/modules/access-control/application/ports";
import { Room } from "@labgate/api/modules/access-control/domain/entities/room";

@CommandHandler(CreateRoomCommand)
export class CreateRoomHandler implements ICommandHandler<CreateRoomCommand> {
  constructor(
    @Inject(ROOM_REPOSITORY)
    private readonly roomRepository: RoomRepository
  ) {}

  @Authorize<CreateRoomCommand>(CreateRoomPolicy)
  @Transactional(primaryDatabase)
  async execute(command: CreateRoomCommand) {
    const {
      name,
      building,
      floor,
      operatingHoursStart,
      operatingHoursEnd,
      requiresExplicitAccess
    } = command.payload;

    const room = Room.create({
      name,
      building,
      floor,
      operatingHoursStart,
      operatingHoursEnd,
      requiresExplicitAccess
    });

    await this.roomRepository.save(room);

    return {
      id: room.id.toString(),
      name: room.name,
      status: room.status,
      createdAt: room.createdAt.toISOString()
    };
  }
}
