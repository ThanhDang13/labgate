import { Command } from "@nestjs/cqrs";

export type RevokeDeviceCommandPayload = {
  deviceId: string;
  revokedBy: string;
};

export type RevokeDeviceCommandResult = {
  id: string;
  status: string;
  revokedAt: string;
};

export class RevokeDeviceCommand extends Command<RevokeDeviceCommandResult> {
  constructor(public readonly payload: RevokeDeviceCommandPayload) {
    super();
  }
}
