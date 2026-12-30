import { generateToken, hashToken } from "@algonyx-platform/auth";
import { serverConfig } from "@/config/server";
import type { DbTransaction } from "@/db/db";
import { replaceAuthToken } from "../repositories/replace-auth-token.repository";

/**
 * Makes a new confirmation link and turns off the older ones. The link is returned
 * only here: the database keeps just the token's hash. Never log it.
 */
export async function createConfirmationLink(tx: DbTransaction, userId: string): Promise<string> {
  const token = generateToken();
  await replaceAuthToken(tx, userId, hashToken(token));

  const link = new URL("/verify-email", serverConfig.allowedOrigin);
  link.searchParams.set("token", token);
  return link.toString();
}
