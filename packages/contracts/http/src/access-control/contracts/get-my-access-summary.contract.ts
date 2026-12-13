import { contract } from "@yasa/dsl-http";
import { getMyAccessSummaryResponseSchema } from "../schemas/get-my-access-summary.schema";

export const getMyAccessSummaryContract = contract("access_logs.my_summary")
  .get("/me/access-summary")
  .version("v1")
  .status(200)
  .summary("Get my access summary")
  .description(
    "Summary of the authenticated user's practice sessions: total and per-room counts of distinct granted visits (one session per room per day)"
  )
  .protected("jwt")
  .response(getMyAccessSummaryResponseSchema)
  .build();
