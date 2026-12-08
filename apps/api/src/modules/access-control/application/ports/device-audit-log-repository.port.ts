import type { DeviceAuditLog } from "@labgate/api/modules/access-control/domain/entities/device-audit-log";
import type { DeviceAuditLogId } from "@labgate/api/modules/access-control/domain/value-objects/device-audit-log-id";
import type { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import type { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

export const DEVICE_AUDIT_LOG_REPOSITORY = Symbol("DEVICE_AUDIT_LOG_REPOSITORY");

export interface DeviceAuditLogRepository {
  save(log: DeviceAuditLog): Promise<void>;
  findById(id: DeviceAuditLogId): Promise<DeviceAuditLog | null>;
  findByDeviceId(deviceId: DeviceId): Promise<DeviceAuditLog[]>;
  findByUserId(userId: UserId): Promise<DeviceAuditLog[]>;
}
