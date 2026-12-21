import { contract } from "@yasa/dsl-http";
import { listRoomsQuerySchema, listRoomsResponseSchema } from "../schemas/list-rooms.schema";

export const listRoomsContract = contract("room.list")
  .get("/rooms")
  .version("v1")
  .status(200)
  .summary("List accessible rooms")
  .description(
    "List open or explicitly granted active rooms, plus rooms managed by the caller as an instructor regardless of status."
  )
  .protected("jwt")
  .query(listRoomsQuerySchema)
  .response(listRoomsResponseSchema)
  .build();
