import {
  checkLinkResponseSchema,
  confirmEmailResponseSchema,
  type SignUpQuerySchemaType,
  signUpResponseSchema,
} from "@algonyx-platform/schemas-types/types";
import { apiRequest } from "@/shared/api/api-request";

export const postSignUp = (input: SignUpQuerySchemaType) =>
  apiRequest("/signup", signUpResponseSchema, { method: "POST", body: input });

export const getCheckLink = (token: string) =>
  apiRequest(`/verify-email?token=${encodeURIComponent(token)}`, checkLinkResponseSchema, {
    method: "GET",
  });

export const postConfirmEmail = (token: string) =>
  apiRequest("/verify-email", confirmEmailResponseSchema, { method: "POST", body: { token } });
