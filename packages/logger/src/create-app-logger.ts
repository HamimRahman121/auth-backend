import { createLogger, format, transports } from "winston";
import type {
  AppLoggerHandle,
  CreateAppLoggerOptions,
  LogFormat,
} from "./types/logger.types";

// format.errors keeps the message and stack of an Error passed to the logger
// (`logger.error(err)`, or as the message of `logger.error("…", err)`); without
// it JSON writes an Error as {}. An Error nested in metadata (`{ error: err }`)
// is still written as {}: pass the Error itself to keep its stack.
const buildFormat = (logFormat: LogFormat) =>
  format.combine(
    format.errors({ stack: true }),
    format.timestamp(),
    logFormat === "json" ? format.json() : format.simple(),
  );

/**
 * A logger that writes to stdout only; shipping the lines is the log
 * collector's job, not the app's. Returns the logger and its close function.
 */
export function createAppLogger(
  options: CreateAppLoggerOptions,
): AppLoggerHandle {
  // On the logger, not the transport: format.errors only sees the Error at logger level.
  const logger = createLogger({
    format: buildFormat(options.format),
    ...(options.level !== undefined && { level: options.level }),
    transports: [
      options.stream
        ? new transports.Stream({ stream: options.stream })
        : new transports.Console(),
    ],
  });

  let loggerClosed: Promise<void> | undefined;

  const flushAndCloseLogger = async (): Promise<void> => {
    // Let lines logged just before (still passing through winston's stream)
    // reach the console first. One turn of the event loop is enough: the
    // console transport writes synchronously.
    await new Promise((resolve) => setImmediate(resolve));
    logger.close();
  };

  const closeLogger = (): Promise<void> => {
    loggerClosed ??= flushAndCloseLogger();
    return loggerClosed;
  };

  return { logger, closeLogger };
}
