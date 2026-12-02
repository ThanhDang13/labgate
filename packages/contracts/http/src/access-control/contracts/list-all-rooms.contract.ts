import { contract } from "@yasa/dsl-http";
import { listAllRoomsQuerySchema, listAllRoomsResponseSchema } from "../schemas/list-all-rooms.schema";

export const listAllRoomsContract = contract("room.list_all")
  .get("/admin/rooms")
  .version("v1")
  .status(200)
  .summary("List all rooms")
  .description("List all rooms with optional status filter (SUPER_ADMIN only)")
  .protected("jwt")
  .query(listAllRoomsQuerySchema)
  .response(listAllRoomsResponseSchema)
  .build();
