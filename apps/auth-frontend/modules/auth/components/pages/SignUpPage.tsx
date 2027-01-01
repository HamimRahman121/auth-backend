"use client";

import type { SignUpServiceDataType } from "@algonyx-platform/schemas-types/types";
import { useState } from "react";
import { CheckYourEmail } from "../(signup)/CheckYourEmail";
import { SignUpForm } from "../(signup)/SignUpForm";
import styles from "../auth.module.css";

export function SignUpPage() {
  const [accepted, setAccepted] = useState<SignUpServiceDataType>();

  return (
    <main className={styles.card}>
      {accepted ? (
        <CheckYourEmail {...accepted} />
      ) : (
        <>
          <h1>Sign up</h1>
          <SignUpForm onAccepted={setAccepted} />
        </>
      )}
    </main>
  );
}
