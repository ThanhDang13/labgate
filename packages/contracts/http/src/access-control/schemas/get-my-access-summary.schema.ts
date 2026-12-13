import { z } from "zod";

export const getMyAccessSummaryResponseSchema = z.object({
  totalSessions: z.number().int().nonnegative(),
  byRoom: z.array(
    z.object({
      roomId: z.uuid(),
      name: z.string(),
      sessions: z.number().int().nonnegative(),
      lastVisit: z.iso.datetime()
    })
  )
});
