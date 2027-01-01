import { closeDbPool, db } from "../../apps/auth-backend/src/db/db";

export const closeSharedConnections = closeDbPool;

export function findUserByEmail(email: string) {
  return db.query.users.findFirst({ where: (user, { eq }) => eq(user.email, email) });
}

/** Every link of the user, oldest first. */
export function findLinks(userId: string) {
  return db.query.authTokens.findMany({
    where: (link, { eq }) => eq(link.userId, userId),
    orderBy: (link, { asc }) => asc(link.createdAt),
  });
}

/** The account and its links, to compare before and after a refused action. */
export async function readAccount(email: string) {
  const user = await findUserByEmail(email);
  return { user, links: user ? await findLinks(user.id) : [] };
}

/** Deletes these users and everything they own, children first. */
export async function deleteUsers(emails: string[]): Promise<void> {
  const ids = "select id from users where email = any($1)";
  await db.$client.query(`delete from sessions where user_id in (${ids})`, [emails]);
  await db.$client.query(`delete from auth_tokens where user_id in (${ids})`, [emails]);
  await db.$client.query("delete from users where email = any($1)", [emails]);
}
