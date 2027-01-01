import type {
  SignUpQuerySchemaType,
  SignUpServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import type { ApiResult } from "@/shared/api/api-request";
import { postSignUp } from "../api/auth.api";

export function signUpService(
  input: SignUpQuerySchemaType,
): Promise<ApiResult<SignUpServiceDataType>> {
  return postSignUp(input);
}
