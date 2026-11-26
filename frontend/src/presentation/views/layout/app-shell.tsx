"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/presentation/views/layout/site-header";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isHomePage = pathname === "/";

  if (isAuthPage || isHomePage) {
    return <main className="min-h-screen w-full overflow-x-hidden">{children}</main>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-slate-50">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-8">{children}</main>
      <footer className="border-t border-yellow-200 bg-yellow-50">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-sm text-slate-500">
          © {new Date().getFullYear()} NordeShopping. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
