import { BaseEntity, Accessor } from "@yasa/ddd";
import { AccessLogId } from "@labgate/api/modules/access-control/domain/value-objects/access-log-id";
import { DeviceId } from "@labgate/api/modules/access-control/domain/value-objects/device-id";
import { UserId } from "@labgate/api/modules/access-control/domain/value-objects/user-id";
import { RoomId } from "@labgate/api/modules/access-control/domain/value-objects/room-id";
import { ACCESS_DECISION, type AccessDecision } from "@labgate/shared";

interface AccessLogProps {
  id: AccessLogId;
  deviceId: DeviceId;
  userId: UserId;
  roomId: RoomId;
  decision: AccessDecision;
  reason: string | null;
  reasonCode: string | null;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateAccessLogProps {
  deviceId: DeviceId;
  userId: UserId;
  roomId: RoomId;
  decision: AccessDecision;
  reason?: string | null;
  reasonCode?: string | null;
}

interface RehydrateAccessLogProps {
  id: string;
  deviceId: string;
  userId: string;
  roomId: string;
  decision: AccessDecision;
  reason: string | null;
  reasonCode: string | null;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class AccessLog extends BaseEntity {
  @Accessor({ readonly: true })
  public readonly id!: AccessLogId;

  @Accessor({ readonly: true })
  public readonly deviceId!: DeviceId;

  @Accessor({ readonly: true })
  public readonly userId!: UserId;

  @Accessor({ readonly: true })
  public readonly roomId!: RoomId;

  @Accessor({ readonly: true })
  public readonly decision!: AccessDecision;

  @Accessor({ readonly: true })
  public readonly reason!: string | null;

  @Accessor({ readonly: true })
  public readonly reasonCode!: string | null;

  @Accessor({ readonly: true })
  public readonly timestamp!: Date;

  private constructor(props: AccessLogProps, isNew = true) {
    super(isNew);
    this.id = props.id;
    this.deviceId = props.deviceId;
    this.userId = props.userId;
    this.roomId = props.roomId;
    this.decision = props.decision;
    this.reason = props.reason;
    this.timestamp = props.timestamp;
  }

  static create(props: CreateAccessLogProps): AccessLog {
    const now = new Date();

    return new AccessLog(
      {
        id: AccessLogId.generate(),
        deviceId: props.deviceId,
        userId: props.userId,
        roomId: props.roomId,
        decision: props.decision,
        reason: props.reason ?? null,
        reasonCode: props.reasonCode ?? null,
        timestamp: now,
        createdAt: now,
        updatedAt: now
      }
    ).finishInitialization();
  }

  static rehydrate(props: RehydrateAccessLogProps): AccessLog {
    const log = new AccessLog(
      {
        id: AccessLogId.rehydrate(props.id),
        deviceId: DeviceId.rehydrate(props.deviceId),
        userId: UserId.rehydrate(props.userId),
        roomId: RoomId.rehydrate(props.roomId),
        decision: props.decision,
        reason: props.reason,
        reasonCode: props.reasonCode,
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

  wasGranted(): boolean {
    return this.decision === ACCESS_DECISION.GRANTED;
  }

  wasDenied(): boolean {
    return this.decision === ACCESS_DECISION.DENIED;
  }
}
