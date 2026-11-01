import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Minha conta" };

export default function AccountPage() {
  return (
    <PlaceholderPage
      title="Minha conta"
      route="/account"
      description="Perfil do usuário autenticado (GET /v1/users/me) e alteração de nome/senha."
      checklist={[
        "Criar o ViewModel use-profile reaproveitando useSession.",
        "Implementar PATCH /v1/users/me (nome) e /v1/users/me/password.",
        "Invalidar a query de sessão após salvar.",
      ]}
    />
  );
}
