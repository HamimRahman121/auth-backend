"use client";

import { useCheckLink } from "../../hooks/use-check-link";
import { ConfirmEmail } from "../(verify-email)/ConfirmEmail";
import styles from "../auth.module.css";

export function VerifyEmailPage({ token }: { token: string }) {
  const link = useCheckLink(token);

  return (
    <main className={styles.card}>
      <h1>Verify email</h1>
      {!link && <p role="status">Checking your link…</p>}
      {link?.ok && <ConfirmEmail token={token} />}
      {link && !link.ok && (
        <p role="alert" className={styles.alert}>
          {link.message}
        </p>
      )}
    </main>
  );
}
