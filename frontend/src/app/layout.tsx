import type { Metadata } from "next";
import { AppShell } from "@/presentation/views/layout/app-shell";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "NordeShopping",
    template: "%s | NordeShopping",
  },
  description: "Plataforma de e-commerce multi-vendedor da NordeShopping.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full w-full overflow-x-hidden">
      <body className="min-h-full w-full overflow-x-hidden antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
