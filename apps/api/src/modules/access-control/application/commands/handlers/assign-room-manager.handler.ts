import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { AssignRoomManagerCommand } from "@labgate/api/modules/access-control/application/commands/assign-room-manager.command";
import { AssignRoomManagerPolicy } from "@labgate/api/modules/access-control/application/policies/assign-room-manager.policy";
import { ROOM_MANAGER_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomManagerRepository } from "@labgate/api/modules/access-control/application/ports";
import { RoomManager } from "@labgate/api/modules/access-control/domain/entities/room-manager";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";

@CommandHandler(AssignRoomManagerCommand)
export class AssignRoomManagerHandler implements ICommandHandler<AssignRoomManagerCommand> {
  constructor(
    @Inject(ROOM_MANAGER_REPOSITORY)
    private readonly roomManagerRepository: RoomManagerRepository
  ) {}

  @Authorize<AssignRoomManagerCommand>(AssignRoomManagerPolicy)
  @Transactional(primaryDatabase)
  async execute(command: AssignRoomManagerCommand) {
    const { instructorId, roomId, assignedBy } = command.payload;

    const manager = RoomManager.create({
      instructorId: UserId.rehydrate(instructorId),
      roomId: RoomId.rehydrate(roomId),
      assignedBy: UserId.rehydrate(assignedBy)
    });

    await this.roomManagerRepository.save(manager);

    return {
      id: manager.id.toString(),
      instructorId: manager.instructorId.toString(),
      roomId: manager.roomId.toString(),
      assignedBy: manager.assignedBy.toString(),
      createdAt: manager.createdAt.toISOString()
    };
  }
}
