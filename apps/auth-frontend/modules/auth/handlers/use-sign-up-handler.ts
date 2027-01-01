import {
  type SignUpQuerySchemaType,
  type SignUpServiceDataType,
  signUpQuerySchema,
} from "@algonyx-platform/schemas-types/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { signUpService } from "../services/sign-up.service";

/** The Sign-up form. `onAccepted` gets the address the link was sent to. */
export function useSignUpHandler(onAccepted: (data: SignUpServiceDataType) => void) {
  const form = useForm<SignUpQuerySchemaType>({
    // The backend's own rules.
    resolver: zodResolver(signUpQuerySchema),
    // A field is first checked when the user leaves it, then on every change.
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const handleSubmit = form.handleSubmit(async (input) => {
    const result = await signUpService(input);
    if (result.ok) {
      onAccepted(result.data);
      return;
    }

    const fieldErrors = Object.entries(result.errors).filter(([field]) => field in input);
    for (const [field, message] of fieldErrors) {
      form.setError(field as keyof SignUpQuerySchemaType, { message });
    }
    if (fieldErrors.length === 0) {
      form.setError("root", { type: String(result.status), message: result.message });
    }
  });

  /** Checks "Confirm password" again when the password changes, if it was filled in already. */
  function recheckConfirmPassword() {
    const { isTouched, invalid } = form.getFieldState("confirmPassword");
    if (isTouched || invalid) void form.trigger("confirmPassword");
  }

  return { form, handleSubmit, recheckConfirmPassword };
}
