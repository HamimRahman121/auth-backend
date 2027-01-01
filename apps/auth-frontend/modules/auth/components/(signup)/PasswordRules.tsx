import { passwordRules } from "@algonyx-platform/schemas-types/types";
import styles from "../auth.module.css";

const LABELS: Record<keyof typeof passwordRules, string> = {
  length: "8 or more characters",
  lowercase: "A lowercase letter",
  uppercase: "An uppercase letter",
  number: "A number",
};

/** A live tick for each password rule. */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className={styles.rules} aria-label="Password rules">
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((rule) => {
        const isMet = passwordRules[rule](password);
        return (
          <li key={rule} data-met={isMet}>
            <span aria-hidden="true">{isMet ? "✓" : "○"}</span> {LABELS[rule]}
            <span className={styles.srOnly}>{isMet ? " (met)" : " (not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
