import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type ConfirmEmailResponseType,
  confirmEmailQuerySchema,
  confirmEmailResponseSchema,
} from "@algonyx-platform/schemas-types/types";
import { confirmEmailService } from "../services/confirm-email.service";

const validateConfirmEmail = validateZodSchema(confirmEmailQuerySchema);

export const confirmEmailController = asyncHandler(async (req, res) => {
  const input = validateConfirmEmail(req.body);
  const data = await confirmEmailService(input);

  const response: ConfirmEmailResponseType = confirmEmailResponseSchema.parse({
    success: true,
    message: "Email verified.",
    data,
  });
  res.status(200).json(response);
});
