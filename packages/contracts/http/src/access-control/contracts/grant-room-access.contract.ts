import { contract } from "@yasa/dsl-http";
import {
  grantRoomAccessParamsSchema,
  grantRoomAccessRequestSchema,
  grantRoomAccessResponseSchema
} from "../schemas/grant-room-access.schema";

export const grantRoomAccessContract = contract("room_access.grant")
  .post("/rooms/:roomId/access")
  .version("v1")
  .status(201)
  .summary("Grant room access to student")
  .description(
    "Grant explicit access to an user for a restricted room (SUPER_ADMIN or room manager)"
  )
  .protected("jwt")
  .params(grantRoomAccessParamsSchema)
  .body(grantRoomAccessRequestSchema)
  .response(grantRoomAccessResponseSchema)
  .build();
