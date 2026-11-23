import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/infrastructure/config/server-env";
import { backendUrl } from "@/infrastructure/http/backend-fetch";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

const ALLOWED_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
type AllowedMethod = (typeof ALLOWED_METHODS)[number];

// injeta o Bearer do cookie httpOnly e devolve a resposta do backend
async function forward(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { path } = await context.params;

  if (path.some((segment) => segment.length === 0 || segment === ".." || segment.includes("\\"))) {
    return NextResponse.json(
      { code: "BAD_REQUEST", message: "Caminho inválido." },
      { status: 400 },
    );
  }

  if (!ALLOWED_METHODS.includes(request.method as AllowedMethod)) {
    return NextResponse.json(
      { code: "METHOD_NOT_ALLOWED", message: "Método não suportado." },
      { status: 405 },
    );
  }

  const target = new URL(backendUrl(`/${path.join("/")}`));
  target.search = request.nextUrl.search;

  const headers = new Headers({
    Accept: "application/vnd.api+json, application/json, */*",
  });
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  const token = request.cookies.get(serverEnv.authCookieName)?.value;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isMultipart = contentType?.toLowerCase().startsWith("multipart/form-data") ?? false;
  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : isMultipart
        ? await request.arrayBuffer()
        : await request.text();

  let backendResponse: Response;
  try {
    backendResponse = await fetch(target, {
      method: request.method,
      headers,
      body: body || undefined,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { code: "UPSTREAM_UNAVAILABLE", message: "Backend indisponível." },
      { status: 502 },
    );
  }

  const responseBody = await backendResponse.text();

  return new NextResponse(responseBody || null, {
    status: backendResponse.status,
    headers: {
      "Content-Type": backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
