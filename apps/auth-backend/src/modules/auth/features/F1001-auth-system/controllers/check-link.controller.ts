import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type CheckLinkResponseType,
  checkLinkQuerySchema,
  checkLinkResponseSchema,
} from "@algonyx-platform/schemas-types/types";
import { checkLinkService } from "../services/check-link.service";

const validateCheckLink = validateZodSchema(checkLinkQuerySchema);

export const checkLinkController = asyncHandler(async (req, res) => {
  const input = validateCheckLink(req.query);
  const data = await checkLinkService(input);

  const response: CheckLinkResponseType = checkLinkResponseSchema.parse({
    success: true,
    message: "Valid link.",
    data,
  });
  res.status(200).json(response);
});
