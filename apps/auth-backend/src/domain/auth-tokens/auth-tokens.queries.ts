import type { AuthToken } from "@algonyx-platform/schemas-types/tables";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { DbExecutor } from "@/db/db";
import { authTokens, users } from "@/db/schema";

/** A link works when it is unused, not replaced, not expired, and its user is still Pending. */
export async function findWorkingLink(
  executor: DbExecutor,
  tokenHash: string,
): Promise<Pick<AuthToken, "id" | "userId"> | undefined> {
  const [link] = await executor
    .select({ id: authTokens.id, userId: authTokens.userId })
    .from(authTokens)
    .innerJoin(users, eq(users.id, authTokens.userId))
    .where(
      and(
        eq(authTokens.tokenHash, tokenHash),
        isNull(authTokens.usedAt),
        isNull(authTokens.invalidatedAt),
        gt(authTokens.expiresAt, sql`now()`),
        eq(users.status, "Pending"),
      ),
    );
  return link;
}
