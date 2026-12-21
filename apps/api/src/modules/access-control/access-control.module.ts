import { Module } from "@nestjs/common";
import { IdentityModule } from "@labgate/api/modules/identity/identity.module";
import { DeviceController } from "@labgate/api/modules/access-control/presentation/controllers/device.controller";
import { RoomController } from "@labgate/api/modules/access-control/presentation/controllers/room.controller";
import { AdminReaderController } from "@labgate/api/modules/access-control/presentation/controllers/admin-reader.controller";
import { AdminDeviceController } from "@labgate/api/modules/access-control/presentation/controllers/admin-device.controller";
import { MeController } from "@labgate/api/modules/access-control/presentation/controllers/me.controller";
import { ReaderController } from "@labgate/api/modules/access-control/presentation/controllers/reader.controller";
import { DrizzleDeviceChallengeRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device-challenge.repository";
import { DrizzleDeviceRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device.repository";
import { DrizzleRoomRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room.repository";
import { DrizzleAccessSessionRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-access-session.repository";
import { DrizzleAccessLogRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-access-log.repository";
import { DrizzleRoomAccessRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room-access.repository";
import { DrizzleRoomManagerRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-room-manager.repository";
import { DrizzleReaderRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-reader.repository";
import { DrizzleDeviceAuditLogRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device-audit-log.repository";
import { DrizzleDeviceUnlockRequestRepository } from "@labgate/api/modules/access-control/infrastructure/persistence/drizzle-device-unlock-request.repository";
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
  READER_REPOSITORY,
  DEVICE_AUDIT_LOG_REPOSITORY,
  DEVICE_UNLOCK_REQUEST_REPOSITORY
} from "@labgate/api/modules/access-control/application/ports";
import { PUBLIC_KEY_VALIDATOR, SIGNATURE_VERIFIER } from "@labgate/api/modules/access-control/domain/ports";
import { RegisterDeviceResourceResolver } from "@labgate/api/modules/access-control/application/policies/register-device-resource.resolver";
import { CreateChallengeResourceResolver } from "@labgate/api/modules/access-control/application/policies/create-challenge-resource.resolver";
import { GetRoomResourceResolver } from "@labgate/api/modules/access-control/application/policies/get-room-resource.resolver";
import { GrantRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/grant-room-access-resource.resolver";
import { RevokeDeviceResourceResolver } from "@labgate/api/modules/access-control/application/policies/revoke-device-resource.resolver";
import { ListAccessLogsResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-access-logs-resource.resolver";
import { ListRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-room-access-resource.resolver";
import { LookupRoomAccessCandidatesResourceResolver } from "@labgate/api/modules/access-control/application/policies/lookup-room-access-candidates-resource.resolver";
import { RevokeRoomAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/revoke-room-access-resource.resolver";
import { InternalGrantAccessResourceResolver } from "@labgate/api/modules/access-control/application/policies/internal-grant-access-resource.resolver";
import { ListDeviceAuditLogsResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-device-audit-logs-resource.resolver";
import { RequestDeviceUnlockResourceResolver } from "@labgate/api/modules/access-control/application/policies/request-device-unlock-resource.resolver";
import { ListMyAccessLogsResourceResolver } from "@labgate/api/modules/access-control/application/policies/list-my-access-logs-resource.resolver";
import { GetMyAccessSummaryResourceResolver } from "@labgate/api/modules/access-control/application/policies/get-my-access-summary-resource.resolver";
import { GetMyDeviceUnlockRequestResourceResolver } from "@labgate/api/modules/access-control/application/policies/get-my-device-unlock-request-resource.resolver";
import { GetMyDeviceResourceResolver } from "@labgate/api/modules/access-control/application/policies/get-my-device.policy";
import * as CommandHandlers from "@labgate/api/modules/access-control/application/commands/handlers";
import * as QueryHandlers from "@labgate/api/modules/access-control/application/queries/handlers";

const commandHandlers = Object.values(CommandHandlers);
const queryHandlers = Object.values(QueryHandlers);

@Module({
  imports: [IdentityModule],
  controllers: [DeviceController, RoomController, AdminReaderController, AdminDeviceController, MeController, ReaderController],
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
    { provide: DEVICE_AUDIT_LOG_REPOSITORY, useClass: DrizzleDeviceAuditLogRepository },
    { provide: DEVICE_UNLOCK_REQUEST_REPOSITORY, useClass: DrizzleDeviceUnlockRequestRepository },
    { provide: PUBLIC_KEY_VALIDATOR, useClass: EcdsaP256Validator },
    { provide: SIGNATURE_VERIFIER, useClass: EcdsaSignatureVerifier },
    RegisterDeviceResourceResolver,
    CreateChallengeResourceResolver,
    GetRoomResourceResolver,
    GrantRoomAccessResourceResolver,
    RevokeDeviceResourceResolver,
    ListAccessLogsResourceResolver,
    ListRoomAccessResourceResolver,
    LookupRoomAccessCandidatesResourceResolver,
    RevokeRoomAccessResourceResolver,
    InternalGrantAccessResourceResolver,
    ListDeviceAuditLogsResourceResolver,
    RequestDeviceUnlockResourceResolver,
    ListMyAccessLogsResourceResolver,
    GetMyAccessSummaryResourceResolver,
    GetMyDeviceResourceResolver,
    GetMyDeviceUnlockRequestResourceResolver
  ],
  exports: [DEVICE_CHALLENGE_REPOSITORY, DEVICE_REPOSITORY]
})
export class AccessControlModule {}
