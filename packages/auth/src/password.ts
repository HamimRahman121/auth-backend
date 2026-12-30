import { argon2id, hash, verify } from "argon2";

/**
 * Argon2id settings for every stored password: OWASP's minimum — 19 MiB of
 * memory, 2 passes, 1 lane. Each hash holds its 19 MiB only while it runs, and
 * runs on the libuv thread pool (4 threads unless UV_THREADPOOL_SIZE says
 * otherwise), so peak memory is about 4 × 19 MiB per process.
 *
 * The settings are written into each hash, so raising them later still
 * verifies old hashes.
 */
export const PASSWORD_HASH_OPTIONS = {
  type: argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

/**
 * NFC (Unicode Normalization Form C, as NIST SP 800-63B-4 §3.1.1 asks) makes
 * the two ways of typing an accented letter — `é` as one code point, or `e` +
 * a combining accent — the same bytes, so a password set on one device works
 * on another. Unlike NFKC it leaves look-alike characters (the `ﬁ` ligature,
 * full-width letters, `²`) distinct.
 */
const normalizePassword = (password: string): string => password.normalize("NFC");

/**
 * An empty pepper would give hashes that look valid but carry no secret, and
 * that never match once a real pepper is set. The caller validates the key's
 * length; this only stops the empty case.
 */
const assertPepper = (pepper: Buffer): void => {
  if (pepper.length === 0) {
    throw new Error("A password pepper is required");
  }
};

/**
 * The Argon2id hash of `password`, keyed with `pepper`: a secret mixed into
 * every hash (Argon2's `secret` input) and kept outside the database, so a
 * stolen copy of the users table alone cannot be cracked (NIST SP 800-63B-4
 * §3.1.1.2). The pepper must never change once passwords are stored with it.
 */
export const hashPassword = async (password: string, pepper: Buffer): Promise<string> => {
  assertPepper(pepper);
  return hash(normalizePassword(password), { ...PASSWORD_HASH_OPTIONS, secret: pepper });
};

/**
 * True when `password` matches `passwordHash`. A value that is not an Argon2
 * hash (a bcrypt hash, an empty string) never matches, rather than throwing.
 */
export const verifyPassword = async (
  password: string,
  passwordHash: string,
  pepper: Buffer,
): Promise<boolean> => {
  assertPepper(pepper);
  try {
    return await verify(passwordHash, normalizePassword(password), { secret: pepper });
  } catch {
    return false;
  }
};
