import { createHash, randomBytes } from "node:crypto";

const TOKEN_BYTES = 32;

/** A new random opaque token (32 bytes), base64url: 43 characters. */
export const generateToken = (): string => randomBytes(TOKEN_BYTES).toString("base64url");

/**
 * The SHA-256 of a token, in hex: what a table stores and looks a token up by,
 * so reading the table does not let anyone use a token. Enough for long random
 * values (a session token, a confirmation link); never for passwords.
 */
export const hashToken = (token: string): string =>
  createHash("sha256").update(token, "utf8").digest("hex");
