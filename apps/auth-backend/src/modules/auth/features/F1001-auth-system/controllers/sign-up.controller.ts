import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type SignUpQuerySchemaType,
  type SignUpResponseType,
  signUpQuerySchema,
} from "@algonyx-platform/schemas-types/types";
import { signUpService } from "../services/sign-up.service";

export const signUpController = asyncHandler(async (req, res) => {
  const payload: SignUpQuerySchemaType = validateZodSchema(signUpQuerySchema)(req.body);
  const data = await signUpService(payload);

  const response: SignUpResponseType = {
    success: true,
    message: "Check your email for a verification link.",
    data,
  };
  res.status(200).json(response);
});
