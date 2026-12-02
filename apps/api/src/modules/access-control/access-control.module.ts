import { Module } from "@nestjs/common";
import { DeviceController } from "@labgate/api/modules/access-control/presentation/controllers/device.controller";
import { RoomController } from "@labgate/api/modules/access-control/presentation/controllers/room.controller";
import { AdminReaderController } from "@labgate/api/modules/access-control/presentation/controllers/admin-reader.controller";
import { ReaderController } from "@labgate/api/modules/access-control/presentation/controllers/reader.controller";
import { DrizzleDeviceChallengeRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device-challenge.repository";
import { DrizzleDeviceRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device.repository";
import { DrizzleRoomRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room.repository";
import { DrizzleAccessSessionRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-access-session.repository";
import { DrizzleAccessLogRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-access-log.repository";
import { DrizzleRoomAccessRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room-access.repository";
import { DrizzleRoomManagerRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room-manager.repository";
import { DrizzleReaderRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-reader.repository";
import { EcdsaP256Validator } from "@labgate/api/modules/access-control/infrastructure/adapters/ecdsa-p256-validator";
import { EcdsaSignatureVerifier } from "@labgate/api/modules/access-control/infrastructure/adapters/ecdsa-signature-verifier";
import {
  DEVICE_CHALLENGE_REPOSITORY,
  DEVICE_REPOSITORY,
  ROOM_REPOSITORY,
  ACCESS_SESSION_REPOSITORY,
  ACCESS_LOG_REPOSITORY,
  ROOM_ACCESS_REPOSITORY,
  ROOM_MANAGER_REPOSITORY,
  READER_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import { PUBLIC_KEY_VALIDATOR, SIGNATURE_VERIFIER } from "@labgate/api/modules/access-control/domain/ports";
import { RegisterDeviceResourceResolver } from "@labgate/api/modules/access-control/application/policies/register-device-resource.resolver";
import { GrantAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/grant-access-resource.resolver";
import { GetRoomResourceResolver } from "@labgate/api/modules/access-control/application/policies/get-room-resource.resolver";
import { GrantRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/grant-room-access-resource.resolver";
import { RevokeDeviceResourceResolver } from "@labgate/api/modules/access-control/application/policies/revoke-device-resource.resolver";
import { ListAccessLogsResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-access-logs-resource.resolver";
import { ListRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-room-access-resource.resolver";
import { RevokeRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/revoke-room-access-resource.resolver";
import { InternalGrantAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/internal-grant-access-resource.resolver";
import * as CommandHandlers from "@labgate/api/modules/access-control/application/commands/handlers";
import * as QueryHandlers from "@labgate/api/modules/access-control/application/queries/handlers";

const commandHandlers = Object.values(CommandHandlers);
const queryHandlers = Object.values(QueryHandlers);

@Module({
  controllers: [DeviceController, RoomController, AdminReaderController, ReaderController],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    { provide: DEVICE_CHALLENGE_REPOSITORY, useClass: DrizzleDeviceChallengeRepository },
    { provide: DEVICE_REPOSITORY, useClass: DrizzleDeviceRepository },
    { provide: ROOM_REPOSITORY, useClass: DrizzleRoomRepository },
    { provide: ACCESS_SESSION_REPOSITORY, useClass: DrizzleAccessSessionRepository },
    { provide: ACCESS_LOG_REPOSITORY, useClass: DrizzleAccessLogRepository },
    { provide: ROOM_ACCESS_REPOSITORY, useClass: DrizzleRoomAccessRepository },
    { provide: ROOM_MANAGER_REPOSITORY, useClass: DrizzleRoomManagerRepository },
    { provide: READER_REPOSITORY, useClass: DrizzleReaderRepository },
    { provide: PUBLIC_KEY_VALIDATOR, useClass: EcdsaP256Validator },
    { provide: SIGNATURE_VERIFIER, useClass: EcdsaSignatureVerifier },
    RegisterDeviceResourceResolver,
    GrantAccessResourceResolver,
    GetRoomResourceResolver,
    GrantRoomAccessResourceResolver,
    RevokeDeviceResourceResolver,
    ListAccessLogsResourceResolver,
    ListRoomAccessResourceResolver,
    RevokeRoomAccessResourceResolver,
    InternalGrantAccessResourceResolver
  ],
  exports: [DEVICE_CHALLENGE_REPOSITORY, DEVICE_REPOSITORY]
})
export class AccessControlModule {}
