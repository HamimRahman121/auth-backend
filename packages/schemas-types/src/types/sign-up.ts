import { z } from "zod";
import { userSchema } from "../tables/users";
import type { BaseApiResponse } from "./base.types";

const NAME_REQUIRED = "Please enter your name.";
const EMAIL_INVALID = "Invalid email address.";
const PASSWORD_WEAK = "Password doesn't meet requirements.";
const PASSWORDS_DIFFER = "Passwords don't match.";

/** Text input: `message` when it is missing, "Invalid request." for a wrong type. */
const text = (message: string) =>
  z.string({ error: (issue) => (issue.input === undefined ? message : "Invalid request.") });

/** The four password rules. The Sign-up page shows a tick for each one. */
export const passwordRules = {
  length: (password: string) => password.length >= 8,
  lowercase: (password: string) => /\p{Ll}/u.test(password),
  uppercase: (password: string) => /\p{Lu}/u.test(password),
  number: (password: string) => /\d/.test(password),
};

export const emailSchema = text(EMAIL_INVALID)
  .normalize()
  .trim()
  .toLowerCase()
  .max(254, EMAIL_INVALID)
  .pipe(z.email(EMAIL_INVALID))
  .refine((email) => email.lastIndexOf("@") <= 64, EMAIL_INVALID);

export const signUpQuerySchema = z
  .strictObject(
    {
      name: text(NAME_REQUIRED)
        .trim()
        .min(1, NAME_REQUIRED)
        .max(100, "Name must be 100 characters or less."),
      email: emailSchema,
      password: text(PASSWORD_WEAK)
        .max(128, PASSWORD_WEAK)
        .refine(
          (password) => Object.values(passwordRules).every((rule) => rule(password)),
          PASSWORD_WEAK,
        ),
      confirmPassword: text(PASSWORDS_DIFFER),
    },
    "Invalid request.",
  )
  .refine((input) => input.password === input.confirmPassword, {
    path: ["confirmPassword"],
    error: PASSWORDS_DIFFER,
    // Also run when another field is wrong, so all errors show at once.
    when: ({ value }) => typeof value === "object" && value !== null,
  });
export type SignUpQuerySchemaType = z.infer<typeof signUpQuerySchema>;

/** What `signUpService` returns to the controller. */
export const signUpServiceDataSchema = z.strictObject({
  email: userSchema.shape.email,
  expiresInMinutes: z.number(),
});
export type SignUpServiceDataType = z.infer<typeof signUpServiceDataSchema>;

export type SignUpResponseType = BaseApiResponse<SignUpServiceDataType>;
