export const serverConfig = {
  port: Number(process.env.PORT ?? 8000),
  /** Our own site: the only one allowed to send POST requests. */
  allowedOrigin: process.env.ALLOWED_ORIGIN ?? "http://localhost:3002",
  bodyLimit: "10kb",
};

export const passwordConfig = {
  /** Secret key mixed into every password hash. It must never change. */
  pepper: Buffer.from(process.env.PASSWORD_PEPPER ?? "", "base64"),
};

export const emailConfig = {
  host: process.env.SMTP_HOST ?? "localhost",
  port: Number(process.env.SMTP_PORT ?? 1025),
  /** Empty for Mailpit, which needs no login. */
  user: process.env.SMTP_USER ?? "",
  password: process.env.SMTP_PASSWORD ?? "",
  from: process.env.EMAIL_FROM ?? "no-reply@auth.local",
};

export const redisConfig = {
  url: process.env.REDIS_URL ?? "redis://localhost:6380",
};
