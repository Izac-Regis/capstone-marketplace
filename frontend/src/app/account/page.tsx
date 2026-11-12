import type { Metadata } from "next";
import { AccountHubView } from "@/presentation/views/account/account-hub-view";

export const metadata: Metadata = {
  title: "Minha conta | Capstone Marketplace",
  description: "Gerencie suas informações de perfil, segurança e preferências.",
};

export default function AccountPage() {
  return <AccountHubView />;
}
