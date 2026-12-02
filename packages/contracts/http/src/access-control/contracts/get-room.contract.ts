import { contract } from "@yasa/dsl-http";
import { getRoomParamsSchema, getRoomResponseSchema } from "../schemas/get-room.schema";

export const getRoomContract = contract("room.get")
  .get("/rooms/:roomId")
  .version("v1")
  .status(200)
  .summary("Get room details")
  .description("Get detailed information about a specific room (role-based visibility)")
  .protected("jwt")
  .params(getRoomParamsSchema)
  .response(getRoomResponseSchema)
  .build();
