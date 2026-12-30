import type SMTPTransport from "nodemailer/lib/smtp-transport";

/** One email to send. `to` is a single address. */
export interface EmailMessage {
  // recipient address
  to: string;
  // sender; the sender's `defaultFrom` when left out
  from?: string;
  // subject line
  subject: string;
  // rendered HTML body
  html?: string;
  // plain-text body
  text?: string;
}

/** What a sender returns once the message is handed over. */
export interface SentEmail {
  // SMTP: the Message-ID header.
  // Memory: a counter id. Null when the transport gave none.
  id: string | null;
}

/** Anything that sends one email: SMTP, or the in-memory sender in tests. */
export interface EmailSender {
  send(message: EmailMessage): Promise<SentEmail>;
}

/** Options for createSmtpSender. */
export interface SmtpSenderOptions {
  // nodemailer SMTP settings: host, port, secure, auth, requireTLS, …
  transport: SMTPTransport.Options;
  // sender used when a message has no `from`; none when left out
  defaultFrom?: string;
}

/** The in-memory sender: keeps every message instead of sending it. */
export interface MemorySender extends EmailSender {
  // every message sent so far, oldest first
  sent: EmailMessage[];
  // the newest message to `to` (or the newest of all), if any
  last(to?: string): EmailMessage | undefined;
  // forgets every message
  clear(): void;
}

