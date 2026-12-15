import { createZodDto } from "@yasa/nest-http";
import { lookupRoomAccessCandidatesContract } from "@labgate/contracts-http/access-control";

export class LookupRoomAccessCandidatesParamsDto extends createZodDto(
  lookupRoomAccessCandidatesContract.getParams()
) {}
export class LookupRoomAccessCandidatesInputDto extends createZodDto(
  lookupRoomAccessCandidatesContract.getBody()
) {}
export class LookupRoomAccessCandidatesOutputDto extends createZodDto(
  lookupRoomAccessCandidatesContract.getResponse()
) {}
