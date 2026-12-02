import { contract } from "@yasa/dsl-http";
import { createReaderSessionRequestSchema, createReaderSessionResponseSchema } from "../schemas/create-reader-session.schema";

export const createReaderSessionContract = contract("reader.session.create")
  .post("/readers/sessions/create")
  .version("v1")
  .status(201)
  .summary("Create reader session")
  .description("Reader authenticates and receives a nonce for access verification (no JWT required)")
  .protected("none")
  .body(createReaderSessionRequestSchema)
  .response(createReaderSessionResponseSchema)
  .build();
