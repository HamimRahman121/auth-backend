import nodemailer from "nodemailer";

import type {
  EmailMessage,
  EmailSender,
  MemorySender,
  SmtpSenderOptions,
} from "./types/email.types";

/**
 * Sends over SMTP with nodemailer: a provider's SMTP relay, or a capture inbox
 * such as Mailpit (`{ host, port, secure: false }`). The transport is created
 * once; nodemailer opens a connection per message unless `pool` is set.
 * A failure is thrown, so a queue worker can retry it.
 */
export const createSmtpSender = ({ transport, defaultFrom }: SmtpSenderOptions): EmailSender => {
  const transporter = nodemailer.createTransport(transport);

  return {
    send: async (message) => {
      const info = await transporter.sendMail({
        from: message.from ?? defaultFrom,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });
      return { id: info.messageId ?? null };
    },
  };
};

/** Keeps messages in memory instead of sending them: for tests and local runs. */
export const createMemorySender = (): MemorySender => {
  const sent: EmailMessage[] = [];

  return {
    sent,
    send: async (message) => {
      sent.push({ ...message });
      return { id: `memory-${sent.length}` };
    },
    last: (to) => [...sent].reverse().find((message) => to === undefined || message.to === to),
    clear: () => void sent.splice(0, sent.length),
  };
};
