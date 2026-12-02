import { createZodDto } from "@yasa/nest-http";
import { createChallengeContract } from "@labgate/contracts-http/access-control";

export class CreateChallengeOutputDto extends createZodDto(createChallengeContract.getResponse()) {}
