import { contract } from "@yasa/dsl-http";
import { listRoomsQuerySchema, listRoomsResponseSchema } from "../schemas/list-rooms.schema";

export const listRoomsContract = contract("room.list")
  .get("/rooms")
  .version("v1")
  .status(200)
  .summary("List accessible rooms")
  .description("List active rooms the student can access (STUDENT role)")
  .protected("jwt")
  .query(listRoomsQuerySchema)
  .response(listRoomsResponseSchema)
  .build();
