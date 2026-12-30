import { CONFIRMATION_LINK_MINUTES } from "@/constants/auth";
import { emailSender } from "@/infrastructure/email/emails";
import { createError } from "@/middleware/error.middleware";

interface ConfirmationEmail {
  to: string;
  link: string;
}

/** Call this only after the transaction that saved the link has finished. */
export async function sendConfirmationEmail({ to, link }: ConfirmationEmail): Promise<void> {
  const intro = "Confirm your email to finish creating your account.";
  const expiry = `This link works once, for ${CONFIRMATION_LINK_MINUTES} minutes.`;
  const ignore = "If you did not sign up, you can ignore this email.";

  try {
    await emailSender.send({
      to,
      subject: "Confirm your email",
      text: [intro, link, expiry, ignore].join("\n\n"),
      html: [intro, `<a href="${link}">Confirm my email</a>`, expiry, ignore]
        .map((line) => `<p>${line}</p>`)
        .join("\n"),
    });
  } catch (error) {
    // The mail server's own message can repeat the address or the link, so keep only its code.
    const { code } = error as { code?: string };
    throw createError.externalApi(`Confirmation email was not sent (${code ?? "unknown"})`);
  }
}
