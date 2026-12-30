export const serverConfig = {
  port: Number(process.env.PORT ?? 8000),
  /** Our own site: the only one allowed to send POST requests. */
  allowedOrigin: process.env.ALLOWED_ORIGIN ?? "http://localhost:3002",
  bodyLimit: "10kb",
};

export const emailConfig = {
  host: process.env.SMTP_HOST ?? "localhost",
  port: Number(process.env.SMTP_PORT ?? 1025),
  from: process.env.EMAIL_FROM ?? "no-reply@auth.local",
};

export const redisConfig = {
  url: process.env.REDIS_URL ?? "redis://localhost:6380",
};
