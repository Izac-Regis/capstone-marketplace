import { NextResponse, type NextRequest } from "next/server";
import type { BackendLoginResult } from "@/domain/entities/user";
import { setAuthCookie } from "@/infrastructure/http/auth-cookie";
import { backendFetch } from "@/infrastructure/http/backend-fetch";
import { registerSchema } from "@/presentation/validation/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const payload: unknown = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: "Dados de cadastro inválidos.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  let registerResponse: Response;
  try {
    registerResponse = await backendFetch("/v1/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
  } catch {
    return NextResponse.json(
      { code: "UPSTREAM_UNAVAILABLE", message: "Backend indisponível. Tente novamente." },
      { status: 502 },
    );
  }

  const registerBody: unknown = await registerResponse.json().catch(() => null);

  if (!registerResponse.ok) {
    return NextResponse.json(
      registerBody ?? { code: "REGISTER_ERROR", message: "Não foi possível criar a conta." },
      { status: registerResponse.status },
    );
  }

  let loginResponse: Response;
  try {
    loginResponse = await backendFetch("/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: parsed.data.email, password: parsed.data.password }),
    });
  } catch {
    return NextResponse.json(
      {
        code: "UPSTREAM_UNAVAILABLE",
        message: "Conta criada, mas não foi possível autenticar automaticamente. Faça login.",
      },
      { status: 502 },
    );
  }

  const loginBody: unknown = await loginResponse.json().catch(() => null);

  if (!loginResponse.ok) {
    // conta criada, mas o login automático falhou
    return NextResponse.json(
      loginBody ?? { code: "AUTH_ERROR", message: "Conta criada. Faça login para continuar." },
      { status: loginResponse.status },
    );
  }

  const login = loginBody as BackendLoginResult;
  const response = NextResponse.json(
    { user: login.user, expiresIn: login.expiresIn },
    { status: 201 },
  );
  setAuthCookie(response, login.token);

  return response;
}
