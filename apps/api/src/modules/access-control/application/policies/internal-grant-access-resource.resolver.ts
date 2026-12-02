import { Injectable } from "@nestjs/common";
import { resolver, type ResolveOf } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { eq, and, lte, gte, or, isNull } from "drizzle-orm";
import { primaryDatabase, type DrizzleDatabase } from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import type { InternalGrantAccessCommandPayload } from "@labgate/api/modules/access-control/application/commands/internal-grant-access.command";

export const InternalGrantAccessResource = resolver("internalgrantaccess")
  .resource<{
    requiresExplicitAccess: boolean;
    hasExplicitAccess: boolean;
    withinOperatingHours: boolean;
  }>()
  .payload<InternalGrantAccessCommandPayload>();

@Injectable()
export class InternalGrantAccessResourceResolver extends InternalGrantAccessResource.implement() {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {
    super();
  }

  override readonly resolve: ResolveOf<typeof InternalGrantAccessResource> = async ({ payload }) => {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schemas.rooms.id, payload.roomId),
      columns: {
        requiresExplicitAccess: true,
        operatingHoursStart: true,
        operatingHoursEnd: true
      }
    });

    if (!room) {
      return null;
    }

    const hasExplicitAccess = room.requiresExplicitAccess
      ? !!(await this.db.query.roomAccess.findFirst({
          where: and(
            eq(schemas.roomAccess.userId, payload.userId),
            eq(schemas.roomAccess.roomId, payload.roomId),
            or(
              isNull(schemas.roomAccess.expiresAt),
              gte(schemas.roomAccess.expiresAt, new Date().toISOString())
            )
          )
        }))
      : false;

    const requestTime = new Date(payload.timestamp);
    const timeStr = requestTime.toTimeString().substring(0, 5);

    const withinOperatingHours =
      !room.operatingHoursStart || !room.operatingHoursEnd
        ? true
        : timeStr >= room.operatingHoursStart && timeStr <= room.operatingHoursEnd;

    return {
      requiresExplicitAccess: room.requiresExplicitAccess,
      hasExplicitAccess,
      withinOperatingHours
    };
  };
}
