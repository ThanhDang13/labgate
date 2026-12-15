import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { Authorize } from "@yasa/nest-policy";
import { Database } from "@yasa/nest-drizzle";
import { and, eq, inArray, or } from "drizzle-orm";
import {
  primaryDatabase,
  type DrizzleDatabase
} from "@labgate/api/integrations/database/database.config";
import * as schemas from "@labgate/runtime-drizzle/schemas";
import { LookupRoomAccessCandidatesQuery } from "@labgate/api/modules/access-control/application/queries/lookup-room-access-candidates.query";
import { LookupRoomAccessCandidatesPolicy } from "@labgate/api/modules/access-control/application/policies/lookup-room-access-candidates.policy";
import { ROLES } from "@labgate/shared";

const MAX_IDENTIFIERS = 100;

@QueryHandler(LookupRoomAccessCandidatesQuery)
export class LookupRoomAccessCandidatesHandler implements IQueryHandler<LookupRoomAccessCandidatesQuery> {
  constructor(@Database(primaryDatabase) private readonly db: DrizzleDatabase) {}

  @Authorize<LookupRoomAccessCandidatesQuery>(LookupRoomAccessCandidatesPolicy)
  async execute(query: LookupRoomAccessCandidatesQuery) {
    const { identifiers } = query.payload;

    const candidates = await this.db
      .select({
        id: schemas.users.id,
        fullname: schemas.users.fullname,
        email: schemas.users.email,
        studentId: schemas.users.studentId,
        role: schemas.users.role
      })
      .from(schemas.users)
      .where(
        and(
          eq(schemas.users.isActive, true),
          inArray(schemas.users.role, [ROLES.STUDENT, ROLES.INSTRUCTOR]),
          or(
            inArray(schemas.users.studentId, identifiers),
            inArray(schemas.users.email, identifiers)
          )
        )
      )
      .limit(MAX_IDENTIFIERS);

    return candidates.map((candidate) => ({
      id: candidate.id,
      fullname: candidate.fullname,
      email: candidate.email,
      studentId: candidate.studentId ?? null,
      role: candidate.role
    }));
  }
}
