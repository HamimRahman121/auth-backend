import type { RequestHandler } from "express";
import { serverConfig } from "@/config/server";
import { MESSAGES } from "@/constants/messages";
import { sendError } from "@/utils/response";

/** Every POST must come from our own site. A missing Origin header is refused too. */
export const checkOrigin: RequestHandler = (req, res, next) => {
  const origin = req.get("origin");
  if (
    req.method === "POST" &&
    (!origin || origin !== serverConfig.allowedOrigin)
  ) {
    sendError(res, 403, MESSAGES.REQUEST_BLOCKED);
    return;
  }
  next();
};
