import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { CreateChallengeCommand } from "@labgate/api/modules/access-control/application/commands/create-challenge.command";
import {
  DEVICE_CHALLENGE_REPOSITORY,
  type DeviceChallengeRepository
} from "@labgate/api/modules/access-control/application/ports";
import { DeviceChallenge } from "@labgate/api/modules/access-control/domain/entities";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { Authorize } from "@yasa/nest-policy";
import { CreateChallengePolicy } from "@labgate/api/modules/access-control/application/policies/create-challenge.policy";

@CommandHandler(CreateChallengeCommand)
export class CreateChallengeHandler implements ICommandHandler<CreateChallengeCommand> {
  constructor(
    @Inject(DEVICE_CHALLENGE_REPOSITORY)
    private readonly challenges: DeviceChallengeRepository
  ) {}

  @Authorize<CreateChallengeCommand>(CreateChallengePolicy)
  @Transactional(primaryDatabase)
  async execute(command: CreateChallengeCommand) {
    const { userId } = command.payload;
    const userIdVo = UserId.rehydrate(userId);

    // Invalidate all existing PENDING challenges for this user
    await this.challenges.invalidateAllPendingByUserId(userIdVo);

    // Create new challenge (expires in 5 minutes)
    const challenge = DeviceChallenge.create({
      userId: userIdVo,
      expiresInMinutes: 5
    });

    await this.challenges.save(challenge);

    return {
      challengeId: challenge.id.toString(),
      nonce: challenge.nonce.toString(),
      expiresAt: challenge.expiresAt.toISOString()
    };
  }
}
