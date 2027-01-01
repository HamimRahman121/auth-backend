import type { SignUpServiceDataType } from "@algonyx-platform/schemas-types/types";
import Link from "next/link";
import { useWatch } from "react-hook-form";
import { useSignUpHandler } from "../../handlers/use-sign-up-handler";
import styles from "../auth.module.css";
import { FormField } from "./FormField";
import { PasswordRules } from "./PasswordRules";

interface SignUpFormProps {
  onAccepted: (data: SignUpServiceDataType) => void;
}

export function SignUpForm({ onAccepted }: SignUpFormProps) {
  const { form, handleSubmit, recheckConfirmPassword } = useSignUpHandler(onAccepted);
  const { control, register } = form;
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control, name: "password" });

  return (
    // `noValidate`: our own messages show, not the browser's.
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {errors.root && (
        <p role="alert" className={styles.alert}>
          {errors.root.message} {errors.root.type === "409" && <Link href="/signin">Sign in</Link>}
        </p>
      )}
      <FormField label="Name" autoComplete="name" error={errors.name} {...register("name")} />
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email}
        {...register("email")}
      />
      <FormField
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
        {...register("password", { onChange: recheckConfirmPassword })}
      />
      <PasswordRules password={password} />
      <FormField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        {...register("confirmPassword")}
      />
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Signing up…" : "Sign up"}
      </button>
      <p>
        Already have an account? <Link href="/signin">Sign in</Link>
      </p>
    </form>
  );
}
