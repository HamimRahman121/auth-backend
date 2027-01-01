import { Router } from "express";
import { RATE_LIMIT_KEYS } from "@/constants/rate-limits";
import { csrfProtection } from "@/middleware/csrf.middleware";
import { rateLimitingOnIndividualUserAndIp } from "@/middleware/rate-limit.middleware";
import { checkLinkController } from "../controllers/check-link.controller";
import { confirmEmailController } from "../controllers/confirm-email.controller";
import { signUpController } from "../controllers/sign-up.controller";

export const authRoutesV1 = Router();

authRoutesV1.post(
  "/signup",
  csrfProtection,
  rateLimitingOnIndividualUserAndIp(RATE_LIMIT_KEYS.AUTH_SIGNUP, { checkEmail: true }),
  signUpController,
);

authRoutesV1.get(
  "/verify-email",
  rateLimitingOnIndividualUserAndIp(RATE_LIMIT_KEYS.AUTH_VERIFY_EMAIL),
  checkLinkController,
);

authRoutesV1.post(
  "/verify-email",
  csrfProtection,
  rateLimitingOnIndividualUserAndIp(RATE_LIMIT_KEYS.AUTH_VERIFY_EMAIL),
  confirmEmailController,
);
