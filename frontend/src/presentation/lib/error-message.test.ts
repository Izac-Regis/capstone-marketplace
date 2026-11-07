import { describe, expect, it } from "vitest";
import { AppError } from "@/domain/errors/app-error";
import { getErrorMessage } from "./error-message";

describe("getErrorMessage", () => {
  it("prioriza a mensagem do backend em erros de autenticação", () => {
    const error = new AppError("unauthorized", "Credenciais inválidas.", { status: 401 });

    expect(getErrorMessage(error)).toBe("Credenciais inválidas.");
  });

  it("usa a mensagem de sessão expirada quando o backend não envia mensagem", () => {
    const error = new AppError("unauthorized", "", { status: 401 });

    expect(getErrorMessage(error)).toBe("Sua sessão expirou. Entre novamente.");
  });

  it("traduz erros de rede", () => {
    const error = new AppError("network", "falhou");

    expect(getErrorMessage(error)).toBe(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
    );
  });

  it("usa mensagem genérica para erros desconhecidos", () => {
    expect(getErrorMessage(new Error("boom"))).toBe(
      "Algo deu errado. Tente novamente em instantes.",
    );
  });
});
