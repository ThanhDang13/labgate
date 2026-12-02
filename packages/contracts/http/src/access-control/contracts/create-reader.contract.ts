import { contract } from "@yasa/dsl-http";
import { createReaderRequestSchema, createReaderResponseSchema } from "../schemas/create-reader.schema";

export const createReaderContract = contract("reader.create")
  .post("/admin/readers")
  .version("v1")
  .status(201)
  .summary("Create a new reader device")
  .description("Admin provisions a new NFC reader device with public key (SUPER_ADMIN only)")
  .protected("jwt")
  .body(createReaderRequestSchema)
  .response(createReaderResponseSchema)
  .build();
