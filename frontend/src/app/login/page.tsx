import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/presentation/views/auth/auth-card";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta no Capstone Marketplace.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-[480px] w-full max-w-[420px] animate-pulse rounded-[32px] bg-white shadow-xl" />}>
      <AuthCard initialTab="login" />
    </Suspense>
  );
}
