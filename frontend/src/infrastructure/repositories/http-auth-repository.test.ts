import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HttpClient } from "../http/http-client";
import { HttpAuthRepository } from "./http-auth-repository";

describe("HttpAuthRepository", () => {
  let http: HttpClient;
  let repository: HttpAuthRepository;

  beforeEach(() => {
    http = {
      get: vi.fn().mockResolvedValue({ user: null }),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn(),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn(),
    };
    repository = new HttpAuthRepository(http);
  });

  it("envia login e cadastro para o BFF", async () => {
    const input = { email: "user@example.com", password: "secret1" };

    await repository.login(input);
    await repository.register({ name: "Gabriel", ...input });

    expect(http.post).toHaveBeenNthCalledWith(1, "/api/auth/login", { body: input });
    expect(http.post).toHaveBeenNthCalledWith(2, "/api/auth/register", {
      body: { name: "Gabriel", ...input },
    });
  });

  it("consulta e encerra a sessão no BFF", async () => {
    await repository.getSession();
    await repository.logout();

    expect(http.get).toHaveBeenCalledWith("/api/auth/session");
    expect(http.post).toHaveBeenCalledWith("/api/auth/logout");
  });

  it("envia a foto de perfil como multipart pelo proxy autenticado", async () => {
    const file = new File(["img"], "avatar.png", { type: "image/png" });

    await repository.updateProfilePhoto(file);

    expect(http.patch).toHaveBeenCalledWith("/api/proxy/v1/users/me/photo", {
      body: expect.any(FormData),
    });
    const formData = vi.mocked(http.patch).mock.calls[0][1]?.body as FormData;
    expect((formData.get("file") as File).name).toBe("avatar.png");
  });

  it("atualiza perfil e senha pelo proxy autenticado", async () => {
    await repository.updateProfile({ name: "Novo nome" });
    await repository.updatePassword({ password: "nova-senha" });

    expect(http.patch).toHaveBeenNthCalledWith(1, "/api/proxy/v1/users/me", {
      body: { name: "Novo nome" },
    });
    expect(http.patch).toHaveBeenNthCalledWith(2, "/api/proxy/v1/users/me/password", {
      body: { password: "nova-senha" },
    });
  });
});
