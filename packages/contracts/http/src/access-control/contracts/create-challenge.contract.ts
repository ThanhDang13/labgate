import { contract } from "@yasa/dsl-http";
import { createChallengeResponseSchema } from "../schemas/create-challenge.schema";

export const createChallengeContract = contract("device.create_challenge")
  .post("/devices/challenge")
  .version("v1")
  .status(201)
  .summary("Create device challenge")
  .description("Creates a challenge for device registration. Invalidates any existing pending challenges.")
  .protected("jwt")
  .response(createChallengeResponseSchema)
  .build();
