import { z } from "zod";

const TIME_OF_DAY_REGEX = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

export const timeOfDaySchema = z
  .string()
  .regex(TIME_OF_DAY_REGEX, "Time must be in HH:MM format (00:00 to 23:59)");
