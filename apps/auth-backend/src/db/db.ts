import { createDatabase } from "@algonyx-platform/db";
import type { TransactionOf } from "@algonyx-platform/db";
import * as schema from "@/db/schema";

// Pool limits are the package defaults: 10 connections, idle ones closed after
// 30 s, a connection attempt fails after 2 s.
const database = createDatabase({
  connectionString: process.env.DATABASE_URL,
  schema,
});

export const db = database.db;

/** An open transaction (`db.transaction((tx) => …)`'s `tx`). */
export type DbTransaction = TransactionOf<typeof db>;

/** The database or an open transaction, for code a transaction may call. */
export type DbExecutor = typeof db | DbTransaction;

/** Ends the pool, waiting for queries already running. */
export const closeDbPool = database.closePool;
