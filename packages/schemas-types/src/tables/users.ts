import { z } from "zod";

/** One row of the `users` table. Backend only: never send `passwordHash` in a response. */
export const userSchema = z.object({
  id: z.uuid(),
  name: z.string().max(100),
  email: z.string().max(254),
  passwordHash: z.string().max(255),
  status: z.enum(["Pending", "Active"]),
  emailVerifiedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof userSchema>;
