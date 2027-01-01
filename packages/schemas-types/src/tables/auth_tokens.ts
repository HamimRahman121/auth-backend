import { z } from "zod";

/** One row of the `auth_tokens` table: one confirmation link. */
export const authTokenSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  tokenHash: z.string().max(64),
  createdAt: z.date(),
  expiresAt: z.date(),
  usedAt: z.date().nullable(),
  invalidatedAt: z.date().nullable(),
});

export type AuthToken = z.infer<typeof authTokenSchema>;
