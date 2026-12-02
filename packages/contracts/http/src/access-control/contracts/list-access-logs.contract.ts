import { contract } from "@yasa/dsl-http";
import { listAccessLogsQuerySchema, listAccessLogsResponseSchema } from "../schemas/list-access-logs.schema";

export const listAccessLogsContract = contract("access_logs.list")
  .get("/access-logs")
  .version("v1")
  .status(200)
  .summary("List access logs")
  .description("List access audit trail (SUPER_ADMIN or instructor for their managed rooms)")
  .protected("jwt")
  .query(listAccessLogsQuerySchema)
  .response(listAccessLogsResponseSchema)
  .build();
