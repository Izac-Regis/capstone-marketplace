import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/presentation/views/auth/auth-card";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua conta no Capstone Marketplace.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="h-[480px] w-full max-w-[420px] animate-pulse rounded-[32px] bg-white shadow-xl" />}>
      <AuthCard initialTab="signup" />
    </Suspense>
  );
}
