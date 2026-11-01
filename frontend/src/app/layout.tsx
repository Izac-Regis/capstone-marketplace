import type { Metadata } from "next";
import { SiteHeader } from "@/presentation/views/layout/site-header";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Capstone Marketplace",
    template: "%s | Capstone Marketplace",
  },
  description: "Plataforma de e-commerce multi-vendedor do projeto Capstone.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
            <footer className="border-slate-200 border-t bg-white">
              <div className="text-slate-500 mx-auto w-full max-w-6xl px-4 py-6 text-sm">
                Capstone Marketplace · Estrutura base do frontend (Next.js + TypeScript)
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
