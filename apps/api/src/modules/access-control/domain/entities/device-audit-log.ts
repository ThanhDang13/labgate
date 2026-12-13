import { BaseEntity, Accessor } from "@yasa/ddd";
import { DeviceAuditLogId } from "@labgate/api/modules/access-control/domain/value-objects/device-audit-log-id";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";

export enum DeviceAuditEvent {
  REGISTERED = "REGISTERED",
  REVOKED = "REVOKED",
  SELF_REVOKED = "SELF_REVOKED"
}

interface DeviceAuditLogProps {
  id: DeviceAuditLogId;
  deviceId: DeviceId;
  userId: UserId;
  event: DeviceAuditEvent;
  performedBy: UserId;
  metadata: Record<string, unknown> | null;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateDeviceAuditLogProps {
  deviceId: DeviceId;
  userId: UserId;
  event: DeviceAuditEvent;
  performedBy: UserId;
  metadata?: Record<string, unknown> | null;
}

interface RehydrateDeviceAuditLogProps {
  id: string;
  deviceId: string;
  userId: string;
  event: DeviceAuditEvent;
  performedBy: string;
  metadata: Record<string, unknown> | null;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class DeviceAuditLog extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: DeviceAuditLogId;

  @Accessor({ readonly: true })
  public readonly deviceId!: DeviceId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly event!: DeviceAuditEvent;

  @Accessor({ readonly: true })
  public readonly performedBy!: UserId;

  @Accessor({ readonly: true })
  public readonly metadata!: Record<string, unknown> | null;

  @Accessor({ readonly: true })
  public readonly timestamp!: Date;

  private constructor(props: DeviceAuditLogProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.deviceId = props.deviceId;
    this.userId = props.userId;
    this.event = props.event;
    this.performedBy = props.performedBy;
    this.metadata = props.metadata;
    this.timestamp = props.timestamp;
  }

  static create(props: CreateDeviceAuditLogProps): DeviceAuditLog {
    const now = new Date();

    return new DeviceAuditLog(
      {
        id: DeviceAuditLogId.generate(),
        deviceId: props.deviceId,
        userId: props.userId,
        event: props.event,
        performedBy: props.performedBy,
        metadata: props.metadata ?? null,
        timestamp: now,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateDeviceAuditLogProps): DeviceAuditLog {
    const log = new DeviceAuditLog(
      {
        id: DeviceAuditLogId.rehydrate(props.id),
        deviceId: DeviceId.rehydrate(props.deviceId),
        userId: UserId.rehydrate(props.userId),
        event: props.event,
        performedBy: UserId.rehydrate(props.performedBy),
        metadata: props.metadata,
        timestamp: props.timestamp,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt
      },
      false
    );

    log.createdAt = props.createdAt;
    log.updatedAt = props.updatedAt;
    return log.finishInitialization();
  }
}
