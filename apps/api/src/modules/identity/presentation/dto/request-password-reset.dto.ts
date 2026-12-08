import { createZodDto } from "@yasa/nest-http";
import {
  requestPasswordResetContract
} from "@labgate/contracts-http/identity";

export class RequestPasswordResetInputDto extends createZodDto(
  requestPasswordResetContract.getBody()
) {}

export class RequestPasswordResetOutputDto extends createZodDto(
  requestPasswordResetContract.getResponse()
) {}
