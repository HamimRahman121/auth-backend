import type { Metadata } from "next";
import { SignInPage } from "@/modules/auth/components/pages/SignInPage";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <SignInPage />;
}
