import type { ComponentProps } from "react";
import type { FieldError } from "react-hook-form";
import styles from "../auth.module.css";

interface FormFieldProps extends ComponentProps<"input"> {
  name: string;
  label: string;
  error?: FieldError;
}

/** A labelled input with its error under it. Spread `register("…")` on it. */
export function FormField({ name, label, error, ...input }: FormFieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error.message}
        </p>
      )}
    </div>
  );
}
