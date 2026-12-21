import { z } from "zod";

export const displayPersonSchema = z.object({
  fullname: z.string(),
  studentId: z.string().nullable()
});

export type DisplayPerson = z.infer<typeof displayPersonSchema>;
