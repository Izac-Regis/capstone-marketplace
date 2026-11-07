import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { backendFetchMock } = vi.hoisted(() => ({ backendFetchMock: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/infrastructure/http/backend-fetch", () => ({
  backendFetch: backendFetchMock,
  backendUrl: (path: string) => `http://backend.test/api${path}`,
}));

import { POST as login } from "./login/route";
import { POST as logout } from "./logout/route";
import { POST as register } from "./register/route";
import { GET as session } from "./session/route";

const loginResult = {
  token: "jwt-token",
  tipoToken: "Bearer",
  expiresIn: "2026-01-02T00:00:00Z",
  user: {
    id: "id-1",
    name: "Gabriel",
    email: "user@example.com",
    role: "CONSUMER",
  },
};

function jsonRequest(path: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function backendJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    backendFetchMock.mockReset();
  });

  it("autentica no backend e grava o token em cookie httpOnly", async () => {
    backendFetchMock.mockResolvedValue(backendJson(loginResult));

    const response = await login(
      jsonRequest("/api/auth/login", {
        email: "user@example.com",
        password: "secret1",
      }),
    );

    expect(backendFetchMock).toHaveBeenCalledWith("/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@example.com", password: "secret1" }),
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      user: loginResult.user,
      expiresIn: loginResult.expiresIn,
    });

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("capstone_token=jwt-token");
    expect(setCookie).toContain("HttpOnly");
  });

  it("rejeita payload inválido sem chamar o backend", async () => {
    const response = await login(
      jsonRequest("/api/auth/login", { email: "not-an-email", password: "" }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(backendFetchMock).not.toHaveBeenCalled();
  });

  it("devolve 401 do backend preservando a mensagem", async () => {
    backendFetchMock.mockResolvedValue(
      backendJson({ code: "INVALID_CREDENTIALS", message: "Credenciais inválidas." }, 401),
    );

    const response = await login(
      jsonRequest("/api/auth/login", {
        email: "user@example.com",
        password: "wrong",
      }),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
  });

  it("devolve 502 quando o backend está indisponível", async () => {
    backendFetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const response = await login(
      jsonRequest("/api/auth/login", {
        email: "user@example.com",
        password: "secret1",
      }),
    );

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({ code: "UPSTREAM_UNAVAILABLE" });
  });
});

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    backendFetchMock.mockReset();
  });

  it("cadastra, faz login automático e devolve 201 com cookie de sessão", async () => {
    backendFetchMock
      .mockResolvedValueOnce(backendJson(loginResult.user, 201))
      .mockResolvedValueOnce(backendJson(loginResult));

    const response = await register(
      jsonRequest("/api/auth/register", {
        name: "Gabriel",
        email: "user@example.com",
        password: "secret1",
      }),
    );

    expect(backendFetchMock).toHaveBeenNthCalledWith(1, "/v1/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Gabriel",
        email: "user@example.com",
        password: "secret1",
      }),
    });
    expect(backendFetchMock).toHaveBeenNthCalledWith(2, "/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@example.com", password: "secret1" }),
    });
    expect(response.status).toBe(201);
    expect(response.headers.get("set-cookie")).toContain("capstone_token=jwt-token");
  });

  it("rejeita payload inválido sem chamar o backend", async () => {
    const response = await register(
      jsonRequest("/api/auth/register", {
        name: "G",
        email: "not-an-email",
        password: "123",
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(backendFetchMock).not.toHaveBeenCalled();
  });

  it("propaga conflito de e-mail do backend", async () => {
    backendFetchMock.mockResolvedValue(
      backendJson({ code: "EMAIL_ALREADY_EXISTS", message: "E-mail já cadastrado." }, 409),
    );

    const response = await register(
      jsonRequest("/api/auth/register", {
        name: "Gabriel",
        email: "user@example.com",
        password: "secret1",
      }),
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      code: "EMAIL_ALREADY_EXISTS",
    });
    expect(backendFetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("GET /api/auth/session", () => {
  beforeEach(() => {
    backendFetchMock.mockReset();
  });

  it("retorna usuário nulo sem cookie e não chama o backend", async () => {
    const response = await session(new NextRequest("http://localhost/api/auth/session"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ user: null });
    expect(backendFetchMock).not.toHaveBeenCalled();
  });

  it("valida o cookie no backend e devolve o usuário", async () => {
    backendFetchMock.mockResolvedValue(backendJson(loginResult.user));

    const response = await session(
      new NextRequest("http://localhost/api/auth/session", {
        headers: { cookie: "capstone_token=jwt-token" },
      }),
    );

    expect(backendFetchMock).toHaveBeenCalledWith("/v1/users/me", {
      headers: { Authorization: "Bearer jwt-token" },
    });
    await expect(response.json()).resolves.toEqual({ user: loginResult.user });
  });

  it("limpa o cookie quando o backend rejeita o token", async () => {
    backendFetchMock.mockResolvedValue(
      backendJson({ code: "UNAUTHORIZED", message: "Token inválido." }, 401),
    );

    const response = await session(
      new NextRequest("http://localhost/api/auth/session", {
        headers: { cookie: "capstone_token=expired" },
      }),
    );

    await expect(response.json()).resolves.toEqual({ user: null });
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("capstone_token=");
    expect(setCookie).toMatch(/Max-Age=0/i);
  });
});

describe("POST /api/auth/logout", () => {
  it("responde 204 e limpa o cookie de sessão", async () => {
    const response = await logout();

    expect(response.status).toBe(204);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("capstone_token=");
    expect(setCookie).toMatch(/Max-Age=0/i);
  });
});

describe("proxy autenticado", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("injeta o Bearer do cookie e repassa status e corpo", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { GET } = await import("../proxy/[...path]/route");
    const response = await GET(
      new NextRequest("http://localhost/api/proxy/v1/cart?page=1", {
        headers: { cookie: "capstone_token=jwt-token" },
      }),
      { params: Promise.resolve({ path: ["v1", "cart"] }) },
    );

    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.toString()).toBe("http://backend.test/api/v1/cart?page=1");
    expect((init.headers as Headers).get("Authorization")).toBe("Bearer jwt-token");
    expect(response.status).toBe(201);
    await expect(response.text()).resolves.toBe('{"items":[]}');
  });

  it("rejeita caminhos com segmentos suspeitos", async () => {
    const { GET } = await import("../proxy/[...path]/route");
    const response = await GET(new NextRequest("http://localhost/api/proxy/x"), {
      params: Promise.resolve({ path: [".."] }),
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ code: "BAD_REQUEST" });
  });
});
