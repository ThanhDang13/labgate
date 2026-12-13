import { createZodDto } from "@yasa/nest-http";
import { getMyAccessSummaryContract } from "@labgate/contracts-http/access-control";

export class GetMyAccessSummaryOutputDto extends createZodDto(
  getMyAccessSummaryContract.getResponse()
) {}
