import type { ErrorResponse, ResponseSchema } from "@repo/schemas-types";
import type { Response } from "express";
import type { z } from "zod";

/**
 * Checks the answer against its schema, then sends it. Fields the schema does not
 * list are removed, so a password hash cannot reach the user by mistake.
 */
export function sendSuccess<T extends ResponseSchema>(
  res: Response,
  responseSchema: T,
  message: string,
  data: z.input<T>["data"],
): void {
  res.status(200).json(responseSchema.parse({ success: true, message, data }));
}

export function sendError(
  res: Response,
  status: number,
  message: string,
  data: ErrorResponse["data"] = {},
): void {
  const body: ErrorResponse = { success: false, message, data };
  res.status(status).json(body);
}
