import { describe, expect, it } from "vitest";
import { toAppError } from "./api-error";

describe("toAppError", () => {
  it.each([
    [400, "validation"],
    [422, "validation"],
    [401, "unauthorized"],
    [403, "forbidden"],
    [404, "not-found"],
    [409, "conflict"],
    [500, "unexpected"],
  ] as const)("mapeia status %i para o kind %s", (status, kind) => {
    expect(toAppError(status, { message: "erro" }).kind).toBe(kind);
  });

  it("preserva code, details e status do ErrorResponse do backend", () => {
    const error = toAppError(400, {
      code: "VALIDATION_ERROR",
      message: "Dados inválidos.",
      details: [{ field: "email" }],
    });

    expect(error).toMatchObject({
      kind: "validation",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Dados inválidos.",
      details: [{ field: "email" }],
    });
  });

  it("usa mensagem padrão quando o corpo não tem message", () => {
    expect(toAppError(500, null).message).toBe("O servidor não conseguiu concluir a operação.");
  });
});
