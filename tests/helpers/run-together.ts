import { expect } from "@playwright/test";
import { db } from "../../apps/auth-backend/src/db/db";

/** How many connections wait, directly or in a queue, for connection $1. */
const COUNT_WAITING = `
  with recursive waiting(pid) as (
    select $1::int
    union
    select activity.pid from pg_stat_activity activity
    join waiting on waiting.pid = any(pg_blocking_pids(activity.pid))
  )
  select count(*)::int - 1 as count from waiting`;

/**
 * Runs the actions at truly the same time. `lock` is a query that makes every action wait;
 * once all of them are waiting, it is undone and they race.
 */
export async function runTogether<T>(
  lock: { query: string; values: string[] },
  actions: (() => Promise<T>)[],
): Promise<PromiseSettledResult<T>[]> {
  const client = await db.$client.connect();
  try {
    await client.query("begin");
    await client.query(lock.query, lock.values);
    const { rows } = await client.query<{ pid: number }>("select pg_backend_pid() as pid");

    const results = Promise.allSettled(actions.map((action) => action()));
    const countWaiting = async () => {
      const waiting = await db.$client.query<{ count: number }>(COUNT_WAITING, [rows[0]?.pid]);
      return waiting.rows[0]?.count;
    };
    await expect
      .poll(countWaiting)
      .toBe(actions.length)
      .finally(() => client.query("rollback"));
    return await results;
  } finally {
    client.release();
  }
}
