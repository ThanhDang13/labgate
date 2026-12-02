import { Device } from "@labgate/api/modules/access-control/domain/entities";
import { UserId, DeviceId } from "@labgate/api/modules/access-control/domain/value-objects";

export const DEVICE_REPOSITORY = Symbol("DEVICE_REPOSITORY");

export interface DeviceRepository {
  save(device: Device): Promise<void>;
  findById(id: DeviceId): Promise<Device | null>;
  findActiveByUserId(userId: UserId): Promise<Device | null>;
  revokeAllByUserId(userId: UserId): Promise<void>;
}
