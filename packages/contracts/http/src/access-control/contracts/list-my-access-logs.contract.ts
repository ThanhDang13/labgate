import { contract } from "@yasa/dsl-http";
import {
  listMyAccessLogsQuerySchema,
  listMyAccessLogsResponseSchema
} from "../schemas/list-my-access-logs.schema";

export const listMyAccessLogsContract = contract("access_logs.list_mine")
  .get("/me/access-logs")
  .version("v1")
  .status(200)
  .summary("List my access logs")
  .description("List the authenticated user's own access log history")
  .protected("jwt")
  .query(listMyAccessLogsQuerySchema)
  .response(listMyAccessLogsResponseSchema)
  .build();
