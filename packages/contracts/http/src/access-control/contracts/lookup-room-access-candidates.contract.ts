import { contract } from "@yasa/dsl-http";
import {
  lookupRoomAccessCandidatesParamsSchema,
  lookupRoomAccessCandidatesRequestSchema,
  lookupRoomAccessCandidatesResponseSchema
} from "../schemas/lookup-room-access-candidates.schema";

export const lookupRoomAccessCandidatesContract = contract("room_access.lookup_candidates")
  .post("/rooms/:roomId/access-candidates")
  .version("v1")
  .status(200)
  .summary("Lookup room access candidates")
  .description(
    "Resolve trimmed student IDs or emails to active students and instructors (SUPER_ADMIN or room manager)"
  )
  .protected("jwt")
  .params(lookupRoomAccessCandidatesParamsSchema)
  .body(lookupRoomAccessCandidatesRequestSchema)
  .response(lookupRoomAccessCandidatesResponseSchema)
  .build();
