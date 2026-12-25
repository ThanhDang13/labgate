import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { eq, and } from "drizzle-orm";
import type { InternalGrantAccessCommandPayload } from "@labgate/api/modules/access-control/application/commands/internal-grant-access.command";

export const InternalGrantAccessResource = resolver("internal_grant_access")
  .resource<{
    deviceUserId: string;
    deviceStatus: string;
    userActive: boolean;
    roomStatus: string;
    roomOperatingHoursStart: string | null;
    roomOperatingHoursEnd: string | null;
    hasExplicitAccess: boolean;
    requiresExplicitAccess: boolean;
    requestTimestamp: string;
    roomManagerIds: string[];
  }>()
  .payload<InternalGrantAccessCommandPayload>();

@Injectable()
export class InternalGrantAccessResourceResolver extends InternalGrantAccessResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof InternalGrantAccessResource> = async ({
    identity,
    payload
  }) => {
    const { deviceId, roomId, userId } = payload;

    // Load device
    const device = await this.db.query.devices.findFirst({
      where: eq(schemas.devices.id, deviceId)
    });

    if (!device) {
      return null;
    }

    const owner = await this.db.query.users.findFirst({
      where: eq(schemas.users.id, device.userId),
      columns: { isActive: true }
    });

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
        where: and(eq(schemas.roomAccess.userId, userId), eq(schemas.roomAccess.roomId, roomId))
      });

      hasExplicitAccess =
        !!explicitAccess &&
        (!explicitAccess.expiresAt || new Date(explicitAccess.expiresAt) > new Date());
    }

    // Load all managers of this room
    const managerRecords = await this.db.query.roomManagers.findMany({
      where: eq(schemas.roomManagers.roomId, roomId),
      columns: { instructorId: true }
    });

    return {
      deviceUserId: device.userId,
      deviceStatus: device.status,
      userActive: owner?.isActive === true,
      roomStatus: room.status,
      roomOperatingHoursStart: room.operatingHoursStart,
      roomOperatingHoursEnd: room.operatingHoursEnd,
      hasExplicitAccess,
      requiresExplicitAccess: room.requiresExplicitAccess,
      requestTimestamp: new Date().toISOString(),
      roomManagerIds: managerRecords.map((record) => record.instructorId)
    };
  };
}
