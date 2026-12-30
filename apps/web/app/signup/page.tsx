import type { Metadata } from "next";
import { SignUpPage } from "@/modules/auth/components/pages/SignUpPage";

export const metadata: Metadata = { title: "Sign up" };

export default function Page() {
  return <SignUpPage />;
}
