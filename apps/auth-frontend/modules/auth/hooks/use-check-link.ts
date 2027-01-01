import type { CheckLinkServiceDataType } from "@algonyx-platform/schemas-types/types";
import { useEffect, useState } from "react";
import type { ApiResult } from "@/shared/api/api-request";
import { checkLinkService } from "../services/verify-email.service";

/** Checks the link when the page opens. Undefined until the answer arrives. */
export function useCheckLink(token: string): ApiResult<CheckLinkServiceDataType> | undefined {
  const [result, setResult] = useState<ApiResult<CheckLinkServiceDataType>>();

  useEffect(() => {
    let isCurrent = true;
    // In development React runs an effect twice. The timer keeps that to one request.
    const timer = setTimeout(async () => {
      const answer = await checkLinkService(token);
      if (isCurrent) setResult(answer);
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [token]);

  return result;
}
