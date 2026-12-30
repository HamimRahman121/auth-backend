import type { CorsOptions } from "cors";
import type { Application, NextFunction, Request, Response } from "express";

/** An async Express handler; asyncHandler forwards its rejection to next(). */
export type AsyncController = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void | Response>;

/** The part of a logger this package needs. A winston logger and `console` both fit. */
export interface CoreLogger {
  info(message: string, ...meta: unknown[]): void;
  warn(message: string, ...meta: unknown[]): void;
  error(message: string, ...meta: unknown[]): void;
}

export interface CreateBaseAppOptions {
  /** Passed to `cors()`. */
  cors: CorsOptions;
  /** Body size limit for JSON bodies, e.g. "10kb". */
  bodyLimit: string;
}

export interface StartHttpServerOptions {
  app: Application;
  port: number;
  logger: CoreLogger;
  /** Closes the app's connections after the server stops (database). */
  close: () => Promise<void>;
}
