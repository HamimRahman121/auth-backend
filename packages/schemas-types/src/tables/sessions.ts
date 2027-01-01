import { z } from "zod";

/** One row of the `sessions` table: one signed-in browser. Never send it in a response. */
export const sessionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  sessionTokenHash: z.string().max(64),
  previousSessionTokenHash: z.string().max(64).nullable(),
  previousTokenExpiresAt: z.date().nullable(),
  csrfTokenHash: z.string().max(64),
  createdAt: z.date(),
  lastActiveAt: z.date(),
  lastRotatedAt: z.date(),
  expiresAt: z.date(),
  revokedAt: z.date().nullable(),
});

export type Session = z.infer<typeof sessionSchema>;
