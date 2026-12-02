import { contract } from "@yasa/dsl-http";
import { revokeRoomManagerParamsSchema, revokeRoomManagerResponseSchema } from "../schemas/revoke-room-manager.schema";

export const revokeRoomManagerContract = contract("room_manager.revoke")
  .delete("/rooms/:roomId/managers/:roomManagerId")
  .version("v1")
  .status(200)
  .summary("Revoke room manager")
  .description("Remove an instructor from managing a room (SUPER_ADMIN only)")
  .protected("jwt")
  .params(revokeRoomManagerParamsSchema)
  .response(revokeRoomManagerResponseSchema)
  .build();
