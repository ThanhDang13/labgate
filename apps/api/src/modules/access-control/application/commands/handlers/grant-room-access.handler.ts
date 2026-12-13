import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { Authorize } from "@yasa/nest-policy";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { GrantRoomAccessCommand } from "@labgate/api/modules/access-control/application/commands/grant-room-access.command";
import { GrantRoomAccessPolicy } from "@labgate/api/modules/access-control/application/policies/grant-room-access.policy";
import { ROOM_ACCESS_REPOSITORY } from "@labgate/api/modules/access-control/application/ports";
import type { RoomAccessRepository } from "@labgate/api/modules/access-control/application/ports";
import {
  USER_REPOSITORY,
  type UserRepository
} from "@labgate/api/modules/identity/application/ports";
import { USER_NOT_FOUND } from "@labgate/api/modules/identity/application/errors";
import { RoomAccess } from "@labgate/api/modules/access-control/domain/entities/room-access";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";

@CommandHandler(GrantRoomAccessCommand)
export class GrantRoomAccessHandler implements ICommandHandler<GrantRoomAccessCommand> {
  constructor(
    @Inject(ROOM_ACCESS_REPOSITORY)
    private readonly roomAccessRepository: RoomAccessRepository,
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository
  ) {}

  @Authorize<GrantRoomAccessCommand>(GrantRoomAccessPolicy)
  @Transactional(primaryDatabase)
  async execute(command: GrantRoomAccessCommand) {
    const { userId, roomId, expiresAt, grantedBy } = command.payload;

    // Block unknown target users with a clean 404 instead of a raw FK violation at insert time
    const user = await this.users.findById(userId);
    if (!user) {
      throw USER_NOT_FOUND.create();
    }

    const access = RoomAccess.create({
      userId: UserId.rehydrate(userId),
      roomId: RoomId.rehydrate(roomId),
      grantedBy: UserId.rehydrate(grantedBy),
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    await this.roomAccessRepository.save(access);

    return {
      id: access.id.toString(),
      userId: access.userId.toString(),
      roomId: access.roomId.toString(),
      expiresAt: access.expiresAt?.toISOString() ?? null,
      createdAt: access.createdAt.toISOString()
    };
  }
}
