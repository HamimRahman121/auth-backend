import { generateToken, hashToken } from "@algonyx-platform/auth";
import { serverConfig } from "@/config/server";

interface ConfirmationLink {
  link: string;
  tokenHash: string;
}

/**
 * Makes a new confirmation link. Save `tokenHash` with `replaceAuthToken`, then
 * email the link. The link holds the real token: never save or log it.
 */
export function createConfirmationLink(): ConfirmationLink {
  const token = generateToken();
  const link = new URL("/verify-email", serverConfig.allowedOrigin);
  link.searchParams.set("token", token);
  return { link: link.toString(), tokenHash: hashToken(token) };
}