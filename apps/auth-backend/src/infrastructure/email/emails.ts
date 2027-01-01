import { createSmtpSender } from "@algonyx-platform/email";
import { emailConfig } from "@/config/server";

const { host, port, user, password, from } = emailConfig;

/** The app's email sender: Mailpit locally, or a real mail server when `SMTP_USER` is set. */
export const emailSender = createSmtpSender({
  transport: {
    host,
    port,
    // Port 465 is encrypted from the start. Other ports switch to TLS after connecting.
    secure: port === 465,
    // Never send the password or a link over an unencrypted connection.
    ...(user && { auth: { user, pass: password }, requireTLS: true }),
  },
  defaultFrom: from,
});
