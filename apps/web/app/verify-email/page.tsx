import type { Metadata } from "next";
import { VerifyEmailPage } from "@/modules/auth/components/pages/VerifyEmailPage";

export const metadata: Metadata = { title: "Verify email" };

export default function Page() {
  return <VerifyEmailPage />;
}
