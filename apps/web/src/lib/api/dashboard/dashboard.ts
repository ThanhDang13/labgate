import { getDashboardStatsContract } from "@labgate/contracts-http/election";
import { CallOptions } from "@yasa/dsl-http";
import { withAuth } from "@labgate/web/lib/api/api";
import { createServerFn } from "@tanstack/react-start";

export const getDashboardStatsFn = createServerFn({ method: "GET" })
  .validator((data: CallOptions<typeof getDashboardStatsContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(getDashboardStatsContract, data);
    });
  });
