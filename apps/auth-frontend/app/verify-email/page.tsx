import type { Metadata } from "next";
import { VerifyEmailPage } from "@/modules/auth/components/pages/VerifyEmailPage";

export const metadata: Metadata = { title: "Verify email" };

export default async function Page({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  return <VerifyEmailPage token={typeof token === "string" ? token : ""} />;
}
