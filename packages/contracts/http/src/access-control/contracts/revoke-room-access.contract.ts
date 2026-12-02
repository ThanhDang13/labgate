import { contract } from "@yasa/dsl-http";
import { revokeRoomAccessParamsSchema, revokeRoomAccessResponseSchema } from "../schemas/revoke-room-access.schema";

export const revokeRoomAccessContract = contract("room_access.revoke")
  .delete("/rooms/:roomId/access/:roomAccessId")
  .version("v1")
  .status(200)
  .summary("Revoke room access")
  .description("Revoke explicit access from a student for a room (SUPER_ADMIN or room manager)")
  .protected("jwt")
  .params(revokeRoomAccessParamsSchema)
  .response(revokeRoomAccessResponseSchema)
  .build();
