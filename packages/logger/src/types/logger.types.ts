import type { Writable } from "node:stream";
import type { Logger } from "winston";

/**
 * "json": one JSON object per line, for log shippers (level, message,
 * timestamp and any trace_id added by tracing instrumentation).
 * "pretty": readable `level: message {meta}` lines, for local work.
 */
export type LogFormat = "json" | "pretty";

export interface CreateAppLoggerOptions {
  format: LogFormat;
  /** Lowest level written; winston's default ("info") when left out. */
  level?: string;
  /** Write here instead of the console. Meant for tests. */
  stream?: Writable;
}

export type AppLogger = Logger;

export interface AppLoggerHandle {
  logger: AppLogger;
  /** Lets the last lines through, then closes the logger. Safe to call more than once. */
  closeLogger: () => Promise<void>;
}
