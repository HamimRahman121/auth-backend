import {
  checkLinkServiceDataSchema,
  confirmEmailServiceDataSchema,
  type SignUpQuerySchemaType,
  signUpServiceDataSchema,
} from "@algonyx-platform/schemas-types/types";
import { apiRequest } from "@/shared/api/api-request";

export const postSignUp = (input: SignUpQuerySchemaType) =>
  apiRequest("/signup", signUpServiceDataSchema, { method: "POST", body: input });

export const getCheckLink = (token: string) =>
  apiRequest(`/verify-email?token=${encodeURIComponent(token)}`, checkLinkServiceDataSchema, {
    method: "GET",
  });

export const postConfirmEmail = (token: string) =>
  apiRequest("/verify-email", confirmEmailServiceDataSchema, { method: "POST", body: { token } });
