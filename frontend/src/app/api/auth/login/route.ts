import { NextResponse, type NextRequest } from "next/server";
import type { BackendLoginResult } from "@/domain/entities/user";
import { setAuthCookie } from "@/infrastructure/http/auth-cookie";
import { backendFetch } from "@/infrastructure/http/backend-fetch";
import { loginSchema } from "@/presentation/validation/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const payload: unknown = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: "Dados de login inválidos.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  let backendResponse: Response;
  try {
    backendResponse = await backendFetch("/v1/auth/login", {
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

  const body: unknown = await backendResponse.json().catch(() => null);

  if (!backendResponse.ok) {
    return NextResponse.json(
      body ?? { code: "AUTH_ERROR", message: "Não foi possível autenticar." },
      { status: backendResponse.status },
    );
  }

  const login = body as BackendLoginResult;
  const response = NextResponse.json({ user: login.user, expiresIn: login.expiresIn });
  setAuthCookie(response, login.token);

  return response;
}
