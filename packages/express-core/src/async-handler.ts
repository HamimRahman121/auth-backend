import type { NextFunction, Request, Response } from "express";
import type { AsyncController } from "./types/express-core.types";

/**
 * Wraps an async handler so a rejected promise reaches Express's error
 * handler through `next(error)`, without a try/catch in every handler.
 */
export const asyncHandler = (fn: AsyncController) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
