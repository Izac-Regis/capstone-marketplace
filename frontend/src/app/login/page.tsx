import type { Metadata } from "next";
import { PlaceholderPage } from "@/presentation/views/common/placeholder-page";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <PlaceholderPage
      title="Entrar"
      route="/login"
      description="Página de autenticação. O core de sessão (BFF + cookie httpOnly) já existe; falta a View e o ViewModel do formulário."
      checklist={[
        "Criar o ViewModel use-login-form com react-hook-form + loginSchema.",
        "Chamar container.auth.login e tratar os erros com getErrorMessage.",
        "Redirecionar para o parâmetro ?redirect= após o login.",
        "Exibir link para /register.",
      ]}
    />
  );
}
