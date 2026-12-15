import { policy, rule, and, or } from "@yasa/nest-policy";
import { hasRole } from "@labgate/contracts-policy";
import { CallerSubject } from "@labgate/api/integrations/policy/caller-subject.resolver";
import { LookupRoomAccessCandidatesResource } from "@labgate/api/modules/access-control/application/policies/lookup-room-access-candidates-resource.resolver";
import { ROLES } from "@labgate/shared";

export const LookupRoomAccessCandidatesPolicy = policy("room_access.lookup_candidates")
  .subject(CallerSubject)
  .resource(LookupRoomAccessCandidatesResource)
  .rule(
    or(
      hasRole(ROLES.SUPER_ADMIN),
      and(
        hasRole(ROLES.INSTRUCTOR),
        rule("room_access.instructor_manages_room")
          .subject<{ id: string }>()
          .resource<{ roomManagerInstructorId: string | null }>()
          .check(({ subject, resource }) => resource.roomManagerInstructorId === subject.id)
      )
    )
  )
  .build();
