import { contract } from "@yasa/dsl-http";
import { listRoomManagersParamsSchema, listRoomManagersResponseSchema } from "../schemas/list-room-managers.schema";

export const listRoomManagersContract = contract("room_managers.list")
  .get("/rooms/:roomId/managers")
  .version("v1")
  .status(200)
  .summary("List room managers")
  .description("List all instructors managing a specific room (SUPER_ADMIN only)")
  .protected("jwt")
  .params(listRoomManagersParamsSchema)
  .response(listRoomManagersResponseSchema)
  .build();
