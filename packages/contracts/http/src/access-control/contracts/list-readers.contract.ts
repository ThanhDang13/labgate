import { contract } from "@yasa/dsl-http";
import { listReadersResponseSchema } from "../schemas/list-readers.schema";

export const listReadersContract = contract("reader.list")
  .get("/admin/readers")
  .version("v1")
  .status(200)
  .summary("List all readers")
  .description("List all reader devices, optionally filtered by room (SUPER_ADMIN only)")
  .protected("jwt")
  .response(listReadersResponseSchema)
  .build();
