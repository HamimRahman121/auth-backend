import type {
  CheckLinkServiceDataType,
  ConfirmEmailServiceDataType,
} from "@algonyx-platform/schemas-types/types";
import type { ApiResult } from "@/shared/api/api-request";
import { getCheckLink, postConfirmEmail } from "../api/auth.api";

/** Asks whether the link still works. Does not confirm anything. */
export function checkLinkService(token: string): Promise<ApiResult<CheckLinkServiceDataType>> {
  return getCheckLink(token);
}

export function confirmEmailService(
  token: string,
): Promise<ApiResult<ConfirmEmailServiceDataType>> {
  return postConfirmEmail(token);
}
