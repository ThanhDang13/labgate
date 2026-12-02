import { contract } from "@yasa/dsl-http";
import { changeRoomStatusParamsSchema, changeRoomStatusRequestSchema, changeRoomStatusResponseSchema } from "../schemas/change-room-status.schema";

export const changeRoomStatusContract = contract("room.change_status")
  .patch("/admin/rooms/:roomId/status")
  .version("v1")
  .status(200)
  .summary("Change room status")
  .description("Change room status (active/inactive/maintenance) (SUPER_ADMIN only)")
  .protected("jwt")
  .params(changeRoomStatusParamsSchema)
  .body(changeRoomStatusRequestSchema)
  .response(changeRoomStatusResponseSchema)
  .build();
