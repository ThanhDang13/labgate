import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and } from "drizzle-orm";
import type { GrantAccessCommandPayload } from "@labgate/api/modules/access-control/application/commands/grant-access.command";

export const GrantAccessResource = resolver("grant_access")
  .resource<{
    deviceUserId: string;
    deviceStatus: string;
    roomStatus: string;
    roomOperatingHoursStart: string | null;
    roomOperatingHoursEnd: string | null;
    hasExplicitAccess: boolean;
    requiresExplicitAccess: boolean;
    requestTimestamp: string;
    roomManagerId: string | null;
  }>()
  .payload<GrantAccessCommandPayload>();

@Injectable()
export class GrantAccessResourceResolver extends GrantAccessResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof GrantAccessResource> = async ({
    identity,
    payload
  }) => {
    const { deviceId, roomId, timestamp } = payload;

    // Load device
    const device = await this.db.query.devices.findFirst({
      where: eq(schemas.devices.id, deviceId)
    });

    if (!device) {
      return null;
    }

    // Load room
    const room = await this.db.query.rooms.findFirst({
      where: eq(schemas.rooms.id, roomId)
    });

    if (!room) {
      return null;
    }

    // Check explicit access if room requires it
    let hasExplicitAccess = false;
    if (room.requiresExplicitAccess) {
      const explicitAccess = await this.db.query.roomAccess.findFirst({
        where: and(
          eq(schemas.roomAccess.userId, device.userId),
          eq(schemas.roomAccess.roomId, roomId)
        )
      });

      hasExplicitAccess =
        !!explicitAccess &&
        (!explicitAccess.expiresAt || new Date(explicitAccess.expiresAt) > new Date());
    }

    // Check if there's a room manager for this room
    const managerRecord = await this.db.query.roomManagers.findFirst({
      where: eq(schemas.roomManagers.roomId, roomId)
    });

    return {
      deviceUserId: device.userId,
      deviceStatus: device.status,
      roomStatus: room.status,
      roomOperatingHoursStart: room.operatingHoursStart,
      roomOperatingHoursEnd: room.operatingHoursEnd,
      hasExplicitAccess,
      requiresExplicitAccess: room.requiresExplicitAccess,
      requestTimestamp: timestamp,
      roomManagerId: managerRecord?.instructorId ?? null
    };
  };
}
