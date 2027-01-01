import type { Metadata } from "next";
import { SignInPage } from "@/modules/auth/components/pages/SignInPage";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/signin">) {
  const { verified } = await searchParams;
  return <SignInPage isVerified={verified === "1"} />;
}
