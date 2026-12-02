import { contract } from "@yasa/dsl-http";
import { updateReaderParamsSchema, updateReaderRequestSchema, updateReaderResponseSchema } from "../schemas/update-reader.schema";

export const updateReaderContract = contract("reader.update")
  .patch("/admin/readers/:readerId")
  .version("v1")
  .status(200)
  .summary("Update reader device")
  .description("Update reader room assignment, description or metadata (SUPER_ADMIN only)")
  .protected("jwt")
  .params(updateReaderParamsSchema)
  .body(updateReaderRequestSchema)
  .response(updateReaderResponseSchema)
  .build();
