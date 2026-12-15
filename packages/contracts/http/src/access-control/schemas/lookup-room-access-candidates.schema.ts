import { z } from "zod";

export const lookupRoomAccessCandidatesParamsSchema = z.object({
  roomId: z.uuid()
});

export const lookupRoomAccessCandidatesRequestSchema = z.object({
  identifiers: z.array(z.string().trim().min(1)).min(1).max(100)
});

export const lookupRoomAccessCandidatesResponseSchema = z.array(
  z.object({
    id: z.uuid(),
    fullname: z.string(),
    email: z.string().email(),
    studentId: z.string().nullable(),
    role: z.string()
  })
);
