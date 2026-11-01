import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Criar conta" };

export default function RegisterPage() {
  return (
    <PlaceholderPage
      title="Criar conta"
      route="/register"
      description="Cadastro de consumidor. O backend cria o usuário com papel CONSUMER e o BFF já faz login automático."
      checklist={[
        "Criar o ViewModel use-register-form com react-hook-form + registerSchema.",
        "Chamar container.auth.register (POST /api/auth/register).",
        "Redirecionar para a home ou para ?redirect= após o cadastro.",
        "Tratar e-mail duplicado (409) com mensagem amigável.",
      ]}
    />
  );
}
