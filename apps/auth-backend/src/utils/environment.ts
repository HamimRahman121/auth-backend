import "dotenv/config";
import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(8000),
  DATABASE_URL: z.url(),
  ALLOWED_ORIGIN: z
    .url()
    .refine(
      (value) => URL.canParse(value) && new URL(value).origin === value,
      "Use only the origin, without a path or a slash at the end",
    ),
});

/** Stops the start-up with a clear message when a variable is missing or wrong. */
export function validateEnvironment(): void {
  const result = environmentSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
}
