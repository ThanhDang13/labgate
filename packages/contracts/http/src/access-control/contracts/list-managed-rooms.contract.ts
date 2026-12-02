import { contract } from "@yasa/dsl-http";
import { listManagedRoomsQuerySchema, listManagedRoomsResponseSchema } from "../schemas/list-managed-rooms.schema";

export const listManagedRoomsContract = contract("room.list_managed")
  .get("/rooms/managed")
  .version("v1")
  .status(200)
  .summary("List managed rooms")
  .description("List rooms the instructor manages (INSTRUCTOR role)")
  .protected("jwt")
  .query(listManagedRoomsQuerySchema)
  .response(listManagedRoomsResponseSchema)
  .build();
