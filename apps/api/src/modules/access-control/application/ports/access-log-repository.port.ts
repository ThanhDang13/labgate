import { AccessLog } from "@labgate/api/modules/access-control/domain/entities/access-log";

export const ACCESS_LOG_REPOSITORY = Symbol("ACCESS_LOG_REPOSITORY");

export interface AccessLogRepository {
  save(log: AccessLog): Promise<void>;
}
