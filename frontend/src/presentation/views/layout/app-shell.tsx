"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/presentation/views/layout/site-header";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isHomePage = pathname === "/";

  if (isAuthPage || isHomePage) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-slate-200 border-t bg-white">
        <div className="text-slate-500 mx-auto w-full max-w-6xl px-4 py-6 text-sm">
          Capstone Marketplace · Estrutura base do frontend (Next.js + TypeScript)
        </div>
      </footer>
    </div>
  );
}

