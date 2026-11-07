import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookie } from "@/infrastructure/http/auth-cookie";
import { backendFetch } from "@/infrastructure/http/backend-fetch";
import { serverEnv } from "@/infrastructure/config/server-env";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(serverEnv.authCookieName)?.value;

  if (!token) {
    return NextResponse.json({ user: null });
  }

  let backendResponse: Response;
  try {
    backendResponse = await backendFetch("/v1/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    return NextResponse.json(
      { code: "UPSTREAM_UNAVAILABLE", message: "Backend indisponível. Tente novamente." },
      { status: 502 },
    );
  }

  if (backendResponse.status === 401 || backendResponse.status === 403) {
    const response = NextResponse.json({ user: null });
    clearAuthCookie(response);
    return response;
  }

  if (!backendResponse.ok) {
    return NextResponse.json(
      { code: "SESSION_UNAVAILABLE", message: "Não foi possível validar a sessão." },
      { status: 502 },
    );
  }

  const user: unknown = await backendResponse.json();
  return NextResponse.json({ user });
}
