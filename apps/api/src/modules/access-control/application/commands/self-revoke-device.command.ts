import { Command } from "@nestjs/cqrs";
import type { DeviceStatus } from "@labgate/shared";

export type SelfRevokeDeviceCommandPayload = {
  userId: string; // From JWT
  deviceId: string;
  timestamp: string; // ISO-8601, embedded in the signature
  signature: string; // ECDSA P-256 over `${deviceId}:${timestamp}`
};

export type SelfRevokeDeviceCommandResult = {
  id: string;
  status: DeviceStatus;
  revokedAt: string;
};

export class SelfRevokeDeviceCommand extends Command<SelfRevokeDeviceCommandResult> {
  constructor(public readonly payload: SelfRevokeDeviceCommandPayload) {
    super();
  }
}
