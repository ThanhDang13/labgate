import { Command } from "@nestjs/cqrs";
import type { DeviceStatus } from "@labgate/shared";

export type RegisterDeviceCommandPayload = {
  userId: string; // From JWT
  challengeId: string;
  publicKey: string;
  signature: string;
};

export type RegisterDeviceCommandResult = {
  deviceId: string;
  status: DeviceStatus;
  registeredAt: string;
};

export class RegisterDeviceCommand extends Command<RegisterDeviceCommandResult> {
  constructor(public readonly payload: RegisterDeviceCommandPayload) {
    super();
  }
}
