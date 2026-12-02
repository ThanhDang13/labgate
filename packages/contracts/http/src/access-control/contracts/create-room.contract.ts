import { contract } from "@yasa/dsl-http";
import { createRoomRequestSchema, createRoomResponseSchema } from "../schemas/create-room.schema";

export const createRoomContract = contract("room.create")
  .post("/admin/rooms")
  .version("v1")
  .status(201)
  .summary("Create a new room")
  .description("Create a new lab room with operating hours and access requirements (SUPER_ADMIN only)")
  .protected("jwt")
  .body(createRoomRequestSchema)
  .response(createRoomResponseSchema)
  .build();
