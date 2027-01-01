import { CONFIRMATION_LINK_MINUTES } from "@/constants/auth";
import { emailSender } from "@/infrastructure/email/emails";
import { createError } from "@/middleware/error.middleware";

interface ConfirmationEmail {
  to: string;
  link: string;
  /** True when a second sign-up changed the password of a Pending account. */
  passwordChanged: boolean;
}

/** Call this only after the transaction that saved the link has finished. */
export async function sendConfirmationEmail({
  to,
  link,
  passwordChanged,
}: ConfirmationEmail): Promise<void> {
  const intro = "Confirm your email to finish creating your account.";
  const expiry = `This link works once, for ${CONFIRMATION_LINK_MINUTES} minutes.`;
  const warning = passwordChanged
    ? ["The password of this account was changed. If you did not do this, do not confirm."]
    : [];
  const ignore = "If you did not sign up, you can ignore this email.";

  try {
    await emailSender.send({
      to,
      subject: "Confirm your email",
      text: [intro, ...warning, link, expiry, ignore].join("\n\n"),
      html: [intro, ...warning, `<a href="${link}">Confirm my email</a>`, expiry, ignore]
        .map((line) => `<p>${line}</p>`)
        .join("\n"),
    });
  } catch (error) {
    // The mail server's own message can repeat the address or the link, so keep only its code.
    const { code } = error as { code?: string };
    throw createError.externalApi(`Confirmation email was not sent (${code ?? "unknown"})`);
  }
}
