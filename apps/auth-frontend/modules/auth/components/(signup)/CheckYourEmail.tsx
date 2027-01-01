import type { SignUpServiceDataType } from "@algonyx-platform/schemas-types/types";

/** The screen after an accepted sign-up. */
export function CheckYourEmail({ email, expiresInMinutes }: SignUpServiceDataType) {
  return (
    <>
      <h1>Check your email</h1>
      <p>
        We sent a confirmation link to <strong>{email}</strong>.
      </p>
      <p>The link works for {expiresInMinutes} minutes.</p>
    </>
  );
}
