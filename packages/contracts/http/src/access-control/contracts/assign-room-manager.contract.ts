import { contract } from "@yasa/dsl-http";
import { assignRoomManagerParamsSchema, assignRoomManagerRequestSchema, assignRoomManagerResponseSchema } from "../schemas/assign-room-manager.schema";

export const assignRoomManagerContract = contract("room_manager.assign")
  .post("/rooms/:roomId/managers")
  .version("v1")
  .status(201)
  .summary("Assign room manager")
  .description("Assign an instructor to manage a specific room (SUPER_ADMIN only)")
  .protected("jwt")
  .params(assignRoomManagerParamsSchema)
  .body(assignRoomManagerRequestSchema)
  .response(assignRoomManagerResponseSchema)
  .build();
