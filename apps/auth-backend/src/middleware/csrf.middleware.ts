import { buildTrustedOrigins, checkCsrfOrigin } from "@algonyx-platform/auth";
import type { NextFunction, Request, Response } from "express";
import { serverConfig } from "@/config/server";
import { createError } from "@/middleware/error.middleware";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];
const trustedOrigins = buildTrustedOrigins([serverConfig.allowedOrigin], { httpsOnly: false });

/**
 * Refuses a state-changing request that does not come from our own site
 * (F1001-FR-2). An Origin check only: `requireSession` checks the CSRF token.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.includes(req.method)) {
    return next();
  }
  const { valid } = checkCsrfOrigin(
    { origin: req.get("origin"), referer: req.get("referer") },
    trustedOrigins,
    true,
  );
  next(valid ? undefined : createError.forbidden("Request blocked."));
}
