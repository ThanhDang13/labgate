import { BaseEntity, Accessor } from "@yasa/ddd";
import { DeviceUnlockRequestId } from "@labgate/api/modules/access-control/domain/value-objects/device-unlock-request-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { DEVICE_UNLOCK_REQUEST_STATUS, type DeviceUnlockRequestStatus } from "@labgate/shared";
import { DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED } from "@labgate/api/modules/access-control/domain/errors";

interface DeviceUnlockRequestProps {
  id: DeviceUnlockRequestId;
  userId: UserId;
  status: DeviceUnlockRequestStatus;
  reason: string | null;
  requestedAt: Date;
  resolvedAt: Date | null;
  resolvedBy: UserId | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateDeviceUnlockRequestProps {
  userId: UserId;
  reason?: string | null;
}

interface RehydrateDeviceUnlockRequestProps {
  id: string;
  userId: string;
  status: DeviceUnlockRequestStatus;
  reason: string | null;
  requestedAt: Date;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class DeviceUnlockRequest extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: DeviceUnlockRequestId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ touchOnSet: true })
  public status!: DeviceUnlockRequestStatus;

  /** Self-reported context for admins; null for requests auto-created by revocation. */
  @Accessor({ touchOnSet: true })
  public reason!: string | null;

  @Accessor({ readonly: true })
  public readonly requestedAt!: Date;

  @Accessor({ touchOnSet: true })
  public resolvedAt!: Date | null;

  @Accessor({ touchOnSet: true })
  public resolvedBy!: UserId | null;

  private constructor(props: DeviceUnlockRequestProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.userId = props.userId;
    this.status = props.status;
    this.reason = props.reason;
    this.requestedAt = props.requestedAt;
    this.resolvedAt = props.resolvedAt;
    this.resolvedBy = props.resolvedBy;
  }

  static create(props: CreateDeviceUnlockRequestProps): DeviceUnlockRequest {
    const now = new Date();

    return new DeviceUnlockRequest({
      id: DeviceUnlockRequestId.generate(),
      userId: props.userId,
      status: DEVICE_UNLOCK_REQUEST_STATUS.PENDING,
      reason: props.reason ?? null,
      requestedAt: now,
      resolvedAt: null,
      resolvedBy: null,
      createdAt: now,
      updatedAt: now
    }).finishInitialization();
  }

  static rehydrate(props: RehydrateDeviceUnlockRequestProps): DeviceUnlockRequest {
    const request = new DeviceUnlockRequest(
      {
        id: DeviceUnlockRequestId.rehydrate(props.id),
        userId: UserId.rehydrate(props.userId),
        status: props.status,
        reason: props.reason,
        requestedAt: props.requestedAt,
        resolvedAt: props.resolvedAt,
        resolvedBy: props.resolvedBy ? UserId.rehydrate(props.resolvedBy) : null,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    request.createdAt = props.createdAt;
    request.updatedAt = props.updatedAt;
    return request.finishInitialization();
  }

  isPending(): boolean {
    return this.status === DEVICE_UNLOCK_REQUEST_STATUS.PENDING;
  }

  reject(resolvedBy: UserId): Date {
    if (!this.isPending()) {
      throw DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED.create();
    }

    this.status = DEVICE_UNLOCK_REQUEST_STATUS.REJECTED;
    this.resolvedAt = new Date();
    this.resolvedBy = resolvedBy;
    return this.resolvedAt;
  }

  approve(resolvedBy: UserId): void {
    if (!this.isPending()) {
      throw DEVICE_UNLOCK_REQUEST_ALREADY_RESOLVED.create();
    }

    this.status = DEVICE_UNLOCK_REQUEST_STATUS.APPROVED;
    this.resolvedAt = new Date();
    this.resolvedBy = resolvedBy;
  }
}
