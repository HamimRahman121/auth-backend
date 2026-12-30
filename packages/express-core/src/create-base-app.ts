import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { CreateBaseAppOptions } from "./types/express-core.types";

/**
 * An Express app with the standard front middleware: CORS, helmet (HSTS left
 * to the reverse proxy), `trust proxy`, no `x-powered-by`, JSON bodies with a
 * size limit, and cookie parsing. The app adds its routes, then the 404 and
 * error handlers.
 */
export function createBaseApp({ cors: corsOptions, bodyLimit }: CreateBaseAppOptions): Express {
  const app = express();
  app.use(cors(corsOptions));
  app.use(helmet({ hsts: false }));
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(bodyParser.json({ limit: bodyLimit }));
  app.use(cookieParser());
  return app;
}
