import { contract } from "@yasa/dsl-http";
import { listRoomAccessParamsSchema, listRoomAccessResponseSchema } from "../schemas/list-room-access.schema";

export const listRoomAccessContract = contract("room_access.list")
  .get("/rooms/:roomId/access")
  .version("v1")
  .status(200)
  .summary("List room access")
  .description("List all students with explicit access to a room (SUPER_ADMIN or room manager)")
  .protected("jwt")
  .params(listRoomAccessParamsSchema)
  .response(listRoomAccessResponseSchema)
  .build();
