import { contract } from "@yasa/dsl-http";
import { revokeReaderParamsSchema, revokeReaderResponseSchema } from "../schemas/revoke-reader.schema";

export const revokeReaderContract = contract("reader.revoke")
  .delete("/admin/readers/:readerId")
  .version("v1")
  .status(200)
  .summary("Revoke reader device")
  .description("Revoke a reader device (SUPER_ADMIN only)")
  .protected("jwt")
  .params(revokeReaderParamsSchema)
  .response(revokeReaderResponseSchema)
  .build();
