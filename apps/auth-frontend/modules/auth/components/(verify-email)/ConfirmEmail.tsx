import { useConfirmEmailHandler } from "../../handlers/use-confirm-email-handler";
import styles from "../auth.module.css";

/** The button for a good link. Nothing is confirmed until it is pressed. */
export function ConfirmEmail({ token }: { token: string }) {
  const { failure, isSending, handleConfirm } = useConfirmEmailHandler(token);
  // 400: the link stopped working after the page opened, so pressing again cannot help.
  const isLinkBad = failure?.status === 400;

  return (
    <>
      {failure && (
        <p role="alert" className={styles.alert}>
          {failure.message}
        </p>
      )}
      {!isLinkBad && (
        <>
          <p>Press the button to finish creating your account.</p>
          <button type="button" onClick={handleConfirm} disabled={isSending}>
            {isSending ? "Confirming…" : "Confirm my email"}
          </button>
        </>
      )}
    </>
  );
}
