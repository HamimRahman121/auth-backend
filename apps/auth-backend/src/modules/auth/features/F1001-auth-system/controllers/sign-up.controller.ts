import { asyncHandler, validateZodSchema } from "@algonyx-platform/express-core";
import {
  type SignUpResponseType,
  signUpQuerySchema,
  signUpResponseSchema,
} from "@algonyx-platform/schemas-types/types";
import { signUpService } from "../services/sign-up.service";

const validateSignUp = validateZodSchema(signUpQuerySchema);

export const signUpController = asyncHandler(async (req, res) => {
  const input = validateSignUp(req.body);
  const data = await signUpService(input);

  const response: SignUpResponseType = signUpResponseSchema.parse({
    success: true,
    message: "Check your email for a verification link.",
    data,
  });
  res.status(200).json(response);
});
