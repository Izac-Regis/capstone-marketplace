import type { Metadata } from "next";
import { AppShell } from "@/presentation/views/layout/app-shell";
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
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
