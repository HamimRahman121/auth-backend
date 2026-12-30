import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";

/** Pool limits. Each one falls back to the package default when left out. */
export interface DatabasePoolOptions {
  /** Most connections open at once. Default 10. */
  max?: number;
  /** Close a connection idle this long, in ms. Default 30 000. */
  idleTimeoutMillis?: number;
  /** Fail when a connection cannot be made in this many ms. Default 2 000. */
  connectionTimeoutMillis?: number;
}

export interface CreateDatabaseOptions<TSchema extends Record<string, unknown>> {
  /** postgres:// or postgresql:// URL. The app reads it from its own config. */
  connectionString: string | undefined;
  /** The app's Drizzle schema (`import * as schema from "…/schema"`). */
  schema: TSchema;
  pool?: DatabasePoolOptions;
  /** Drizzle's query logging. Default false. */
  logQueries?: boolean;
}

export type Database<TSchema extends Record<string, unknown>> =
  NodePgDatabase<TSchema> & { $client: Pool };

export interface DatabaseHandle<TSchema extends Record<string, unknown>> {
  db: Database<TSchema>;
  pool: Pool;
  /** Ends the pool, waiting for running queries. Safe to call more than once. */
  closePool: () => Promise<void>;
}

/** An open transaction of `TDb` (`db.transaction((tx) => …)`'s `tx`). */
export type TransactionOf<TDb extends { transaction: (...args: never[]) => unknown }> =
  Parameters<Parameters<TDb["transaction"]>[0]>[0];

/** The fields of a Postgres error this package reads; any driver error fits. */
export interface PgErrorLike {
  /** The SQLSTATE code, e.g. "23505" for a unique violation. */
  code?: string;
  /** The constraint or index name Postgres reports. */
  constraint?: string;
  cause?: unknown;
}
