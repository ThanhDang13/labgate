import { contract } from "@yasa/dsl-http";
import { readerGrantAccessRequestSchema, readerGrantAccessResponseSchema } from "../schemas/reader-grant-access.schema";

export const readerGrantAccessContract = contract("reader.grant_access")
  .post("/readers/grant-access")
  .version("v1")
  .status(200)
  .summary("Grant access via reader")
  .description("Reader verifies dual signatures (reader + device) and grants room access (no JWT required)")
  .protected("none")
  .body(readerGrantAccessRequestSchema)
  .response(readerGrantAccessResponseSchema)
  .build();
