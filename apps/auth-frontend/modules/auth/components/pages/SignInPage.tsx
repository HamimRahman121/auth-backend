import styles from "../auth.module.css";

export function SignInPage({ isVerified }: { isVerified: boolean }) {
  return (
    <main className={styles.card}>
      <h1>Sign in</h1>
      {isVerified && (
        <p role="status" className={styles.success}>
          Email verified.
        </p>
      )}
    </main>
  );
}
