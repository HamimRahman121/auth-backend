import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import type {
  CreateDatabaseOptions,
  DatabaseHandle,
} from "./types/db.types";

export const DEFAULT_POOL_OPTIONS = {
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 2_000,
} as const;

/**
 * A pg pool and a Drizzle database over it. No connection is opened until the
 * first query. Returns the database, the pool and a close function for shutdown.
 */
export function createDatabase<TSchema extends Record<string, unknown>>(
  options: CreateDatabaseOptions<TSchema>,
): DatabaseHandle<TSchema> {
  const pool = new Pool({
    connectionString: options.connectionString,
    ...DEFAULT_POOL_OPTIONS,
    ...options.pool,
  });

  const db = drizzle(pool, {
    schema: options.schema,
    logger: options.logQueries ?? false,
  });

  let poolEnded: Promise<void> | undefined;

  // Test cleanup and process shutdown may both call it; a second call waits
  // for the first instead of ending the pool twice (which throws).
  const closePool = (): Promise<void> => {
    poolEnded ??= pool.end();
    return poolEnded;
  };

  return { db, pool, closePool };
}
