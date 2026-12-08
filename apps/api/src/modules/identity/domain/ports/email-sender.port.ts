import type { OtpCode, Email } from "@labgate/api/modules/identity/domain/value-objects";

export const EMAIL_SENDER = Symbol("EMAIL_SENDER");

export interface EmailSender {
  sendPasswordResetOtp(email: Email, otp: OtpCode): Promise<void>;
}
