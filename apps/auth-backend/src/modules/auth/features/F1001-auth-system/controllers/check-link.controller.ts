import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type CheckLinkQuerySchemaType,
  type CheckLinkResponseType,
  checkLinkQuerySchema,
} from "@algonyx-platform/schemas-types/types";
import { checkLinkService } from "../services/check-link.service";

export const checkLinkController = asyncHandler(async (req, res) => {
  const payload: CheckLinkQuerySchemaType = validateZodSchema(checkLinkQuerySchema)(req.query);
  const data = await checkLinkService(payload);

  const response: CheckLinkResponseType = {
    success: true,
    message: "Valid link.",
    data,
  };
  res.status(200).json(response);
});
