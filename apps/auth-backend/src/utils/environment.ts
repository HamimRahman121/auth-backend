import "dotenv/config";
import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8000),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url().default("redis://localhost:6380"),
  ALLOWED_ORIGIN: z.url().default("http://localhost:3002"),
  PASSWORD_PEPPER: z
    .base64()
    .refine((key) => Buffer.from(key, "base64").length >= 32, "Must be at least 32 bytes"),
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().default(""),
  SMTP_PASSWORD: z.string().default(""),
  EMAIL_FROM: z.string().min(1).default("no-reply@auth.local"),
});

/** Stops the start-up with a clear message when a variable is missing or wrong. */
export function validateEnvironment(): void {
  const result = environmentSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
}
