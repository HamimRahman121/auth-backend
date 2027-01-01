import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ApiFailure } from "@/shared/api/api-request";
import { confirmEmailService } from "../services/verify-email.service";

/** Confirms the email when the button is pressed, then opens Sign in. */
export function useConfirmEmailHandler(token: string) {
  const router = useRouter();
  const [failure, setFailure] = useState<ApiFailure>();
  const [isSending, setIsSending] = useState(false);

  async function handleConfirm() {
    setIsSending(true);
    const result = await confirmEmailService(token);
    if (result.ok) {
      // `replace`, so the Back button does not return to a used link.
      router.replace("/signin?verified=1");
      return;
    }
    setFailure(result);
    setIsSending(false);
  }

  return { failure, isSending, handleConfirm };
}
