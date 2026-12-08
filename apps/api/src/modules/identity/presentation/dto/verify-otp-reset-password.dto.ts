import { createZodDto } from "@yasa/nest-http";
import {
  verifyOtpAndResetPasswordContract
} from "@labgate/contracts-http/identity";

export class VerifyOtpAndResetPasswordInputDto extends createZodDto(
  verifyOtpAndResetPasswordContract.getBody()
) {}

export class VerifyOtpAndResetPasswordOutputDto extends createZodDto(
  verifyOtpAndResetPasswordContract.getResponse()
) {}
