import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import type { SellerApplicationResult } from "@/domain/entities/seller-application";
import { backendFetch } from "@/infrastructure/http/backend-fetch";
import { serverEnv } from "@/infrastructure/config/server-env";
import { sellerApplicationSchema } from "@/presentation/validation/seller-application";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  // Validar corpo da requisição
  const payload: unknown = await request.json().catch(() => null);
  const parsed = sellerApplicationSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: "Dados da solicitação inválidos.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  // Ler token de autenticação do cookie
  const cookieStore = await cookies();
  const token = cookieStore.get(serverEnv.authCookieName)?.value;

  if (!token) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Você precisa estar autenticado para criar uma loja." },
      { status: 401 },
    );
  }

  // Repassar para o backend
  let backendResponse: Response;
  try {
    backendResponse = await backendFetch("/v1/seller-applications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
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
      body ?? {
        code: "SELLER_APPLICATION_ERROR",
        message: "Não foi possível criar a solicitação de vendedor.",
      },
      { status: backendResponse.status },
    );
  }

  return NextResponse.json(body as SellerApplicationResult, { status: 201 });
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(serverEnv.authCookieName)?.value;

  if (!token) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "Você precisa estar autenticado para consultar sua solicitação." },
      { status: 401 },
    );
  }

  let backendResponse: Response;
  try {
    backendResponse = await backendFetch("/v1/seller-applications/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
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
      body ?? {
        code: "SELLER_APPLICATION_ERROR",
        message: "Não foi possível consultar sua solicitação de vendedor.",
      },
      { status: backendResponse.status },
    );
  }

  return NextResponse.json(body as SellerApplicationResult | null);
}
