import { Injectable } from "@nestjs/common";
import type { EmailSender } from "@labgate/api/modules/identity/domain/ports";
import type { OtpCode, Email } from "@labgate/api/modules/identity/domain/value-objects";

@Injectable()
export class ConsoleEmailSender implements EmailSender {
  async sendPasswordResetOtp(email: Email, otp: OtpCode): Promise<void> {
    console.log("=".repeat(60));
    console.log("PASSWORD RESET EMAIL");
    console.log("=".repeat(60));
    console.log(`To: ${email.toString()}`);
    console.log(`Subject: Password Reset OTP`);
    console.log("");
    console.log("Your password reset OTP code is:");
    console.log("");
    console.log(`    ${otp.toString()}`);
    console.log("");
    console.log("This code will expire in 10 minutes.");
    console.log("If you did not request this, please ignore this email.");
    console.log("=".repeat(60));
  }
}
