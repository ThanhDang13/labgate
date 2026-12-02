import { contract } from "@yasa/dsl-http";
import { updateRoomParamsSchema, updateRoomRequestSchema, updateRoomResponseSchema } from "../schemas/update-room.schema";

export const updateRoomContract = contract("room.update")
  .patch("/admin/rooms/:roomId")
  .version("v1")
  .status(200)
  .summary("Update room details")
  .description("Update lab room information (SUPER_ADMIN only)")
  .protected("jwt")
  .params(updateRoomParamsSchema)
  .body(updateRoomRequestSchema)
  .response(updateRoomResponseSchema)
  .build();
