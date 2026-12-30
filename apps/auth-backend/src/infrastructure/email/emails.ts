import { createSmtpSender } from "@algonyx-platform/email";
import { emailConfig } from "@/config/server";

/** The app's email sender. Locally it delivers to Mailpit. */
export const emailSender = createSmtpSender({
  transport: { host: emailConfig.host, port: emailConfig.port, secure: false },
  defaultFrom: emailConfig.from,
});
