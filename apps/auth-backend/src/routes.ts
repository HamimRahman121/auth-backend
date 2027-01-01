import type { Express } from "express";
import { authRoutesV1 } from "@/modules/auth/features/F1001-auth-system/routes/auth.routes";

export const registerRoutes = (app: Express) => {
  app.use("/api/auth/v1", authRoutesV1);
};
