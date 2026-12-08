import { Command } from "@nestjs/cqrs";

export type VerifyOtpAndResetPasswordPayload = {
  usernameOrEmail: string;
  otp: string;
  newPassword: string;
};

export type VerifyOtpAndResetPasswordResult = {
  message: string;
};

export class VerifyOtpAndResetPasswordCommand extends Command<VerifyOtpAndResetPasswordResult> {
  constructor(public readonly payload: VerifyOtpAndResetPasswordPayload) {
    super();
  }
}
