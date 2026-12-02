import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { Inject } from "@nestjs/common";
import { RegisterDeviceCommand } from "@labgate/api/modules/access-control/application/commands/register-device.command";
import {
  DEVICE_CHALLENGE_REPOSITORY,
  DEVICE_REPOSITORY,
  type DeviceChallengeRepository,
  type DeviceRepository
} from "@labgate/api/modules/access-control/application/ports";
import {
  PUBLIC_KEY_VALIDATOR,
  SIGNATURE_VERIFIER,
  type PublicKeyValidator,
  type SignatureVerifier
} from "@labgate/api/modules/access-control/domain/ports";
import { Device } from "@labgate/api/modules/access-control/domain/entities";
import {
  UserId,
  DeviceChallengeId,
  PublicKey
} from "@labgate/api/modules/access-control/domain/value-objects";
import { Transactional } from "@yasa/nest-drizzle";
import { primaryDatabase } from "@labgate/api/integrations/database/database.config";
import { Authorize } from "@yasa/nest-policy";
import { RegisterDevicePolicy } from "@labgate/api/modules/access-control/application/policies/register-device.policy";
import {
  INVALID_SIGNATURE,
  CHALLENGE_NOT_FOUND
} from "@labgate/api/modules/access-control/domain/errors";

@CommandHandler(RegisterDeviceCommand)
export class RegisterDeviceHandler implements ICommandHandler<RegisterDeviceCommand> {
  constructor(
    @Inject(DEVICE_CHALLENGE_REPOSITORY)
    private readonly challenges: DeviceChallengeRepository,
    @Inject(DEVICE_REPOSITORY)
    private readonly devices: DeviceRepository,
    @Inject(PUBLIC_KEY_VALIDATOR)
    private readonly validator: PublicKeyValidator,
    @Inject(SIGNATURE_VERIFIER)
    private readonly verifier: SignatureVerifier
  ) {}

  @Authorize<RegisterDeviceCommand>(RegisterDevicePolicy)
  @Transactional(primaryDatabase)
  async execute(command: RegisterDeviceCommand) {
    const { userId, challengeId, publicKey: publicKeyString, signature } = command.payload;

    // Load and validate challenge (policy already checked ownership, status, expiry)
    const challenge = await this.challenges.findById(DeviceChallengeId.rehydrate(challengeId));
    if (!challenge) {
      throw CHALLENGE_NOT_FOUND.create();
    }

    // Check attempt count
    if (challenge.isExhausted()) {
      challenge.markAsInvalid();
      await this.challenges.save(challenge);
      throw INVALID_SIGNATURE.create();
    }

    // Increment attempt count
    challenge.incrementAttempt();

    const publicKey = await PublicKey.create(publicKeyString, this.validator);

    // Verify signature using nonce VO
    const isValid = await publicKey.verify(challenge.nonce.toString(), signature, this.verifier);

    if (!isValid) {
      // Mark as invalid if exhausted attempts
      if (challenge.isExhausted()) {
        challenge.markAsInvalid();
      }
      await this.challenges.save(challenge);
      throw INVALID_SIGNATURE.create();
    }

    // Signature valid - mark challenge as used
    challenge.markAsUsed();
    await this.challenges.save(challenge);

    // Create public key VO with validation

    // Revoke existing active device for this user
    const userIdVo = UserId.rehydrate(userId);
    await this.devices.revokeAllByUserId(userIdVo);

    // Create new device
    const device = Device.create({
      userId: userIdVo,
      publicKey
    });

    await this.devices.save(device);

    return {
      deviceId: device.id.toString(),
      status: device.status,
      registeredAt: device.registeredAt.toISOString()
    };
  }
}
