import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type ConfirmEmailQuerySchemaType,
  type ConfirmEmailResponseType,
  confirmEmailQuerySchema,
} from "@algonyx-platform/schemas-types/types";
import { confirmEmailService } from "../services/confirm-email.service";

export const confirmEmailController = asyncHandler(async (req, res) => {
  const payload: ConfirmEmailQuerySchemaType = validateZodSchema(confirmEmailQuerySchema)(req.body);
  const data = await confirmEmailService(payload);

  const response: ConfirmEmailResponseType = {
    success: true,
    message: "Email verified.",
    data,
  };
  res.status(200).json(response);
});
