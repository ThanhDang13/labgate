import { contract } from "@yasa/dsl-http";
import { getReaderParamsSchema, getReaderResponseSchema } from "../schemas/get-reader.schema";

export const getReaderContract = contract("reader.get")
  .get("/admin/readers/by-public-key/:publicKey")
  .version("v1")
  .status(200)
  .summary("Get reader by public key")
  .description("Retrieve reader device details by public key (SUPER_ADMIN only)")
  .protected("jwt")
  .params(getReaderParamsSchema)
  .response(getReaderResponseSchema)
  .build();
