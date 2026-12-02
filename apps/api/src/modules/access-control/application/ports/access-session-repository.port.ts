import { AccessSession } from "@labgate/api/modules/access-control/domain/entities/access-session";
import { AccessSessionId } from "@labgate/api/modules/access-control/domain/value-objects/access-session-id";
import { Nonce } from "@labgate/api/modules/access-control/domain/value-objects/nonce";

export const ACCESS_SESSION_REPOSITORY = Symbol("ACCESS_SESSION_REPOSITORY");

export interface AccessSessionRepository {
  save(session: AccessSession): Promise<void>;
  findById(id: AccessSessionId): Promise<AccessSession | null>;
  findByNonce(nonce: Nonce): Promise<AccessSession | null>;
}
