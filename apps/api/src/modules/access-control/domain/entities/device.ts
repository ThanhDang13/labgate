import { BaseEntity, Accessor } from "@yasa/ddd";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { PublicKey } from "@labgate/api/modules/access-control/domain/value-objects/public-key";
import { DEVICE_STATUS, type DeviceStatus } from "@labgate/shared";

interface DeviceProps {
  id: DeviceId;
  userId: UserId;
  publicKey: PublicKey;
  status: DeviceStatus;
  registeredAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateDeviceProps {
  userId: UserId;
  publicKey: PublicKey;
}

interface RehydrateDeviceProps {
  id: string;
  userId: string;
  publicKey: string;
  status: DeviceStatus;
  registeredAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Device extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: DeviceId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly publicKey!: PublicKey;

  @Accessor({ touchOnSet: true })
  public status!: DeviceStatus;

  @Accessor({ readonly: true })
  public readonly registeredAt!: Date;

  @Accessor({ touchOnSet: true, allowUndefined: true })
  public revokedAt!: Date | null;

  private constructor(
    props: DeviceProps,
    isNew = true
  ) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.publicKey = props.publicKey;
    this.status = props.status;
    this.registeredAt = props.registeredAt;
    this.revokedAt = props.revokedAt;
  }

  static create(props: CreateDeviceProps): Device {
    const now = new Date();

    return new Device({
      id: DeviceId.generate(),
      userId: props.userId,
      publicKey: props.publicKey,
      status: DEVICE_STATUS.ACTIVE,
      registeredAt: now,
      revokedAt: null,
      createdAt: now,
      updatedAt: now
    }).finishInitialization();
  }

  static rehydrate(props: RehydrateDeviceProps): Device {
    const device = new Device({
      id: DeviceId.rehydrate(props.id),
      userId: UserId.rehydrate(props.userId),
      publicKey: PublicKey.rehydrate(props.publicKey),
      status: props.status,
      registeredAt: props.registeredAt,
      revokedAt: props.revokedAt,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt
    }, false);

    device.createdAt = props.createdAt;
    device.updatedAt = props.updatedAt;
    return device.finishInitialization();
  }

  isActive(): boolean {
    return this.status === DEVICE_STATUS.ACTIVE;
  }

  revoke(): void {
    if (this.status === DEVICE_STATUS.REVOKED) {
      return; // Already revoked
    }

    this.status = DEVICE_STATUS.REVOKED;
    this.revokedAt = new Date();
  }
}
