import { describe, expect, it } from "vitest";
import { AppError } from "@/domain/errors/app-error";
import { getErrorMessage } from "./error-message";
import { formatCurrencyBRL, formatFileSize } from "./format";
import { cn } from "./cn";

describe("presentation/lib", () => {
  it("getErrorMessage cobre todos os kinds", () => {
    expect(getErrorMessage(new AppError("forbidden", "no"))).toBe("Você não tem permissão para esta ação.");
    expect(getErrorMessage(new AppError("not-found", "nf"))).toBe("O recurso solicitado não foi encontrado.");
    expect(getErrorMessage(new AppError("validation", ""))).toBe("Dados inválidos. Revise os campos.");
    expect(getErrorMessage(new AppError("validation", "Campo inválido"))).toBe("Campo inválido");
    expect(getErrorMessage(new AppError("conflict", ""))).toBe("Não foi possível concluir: conflito de dados.");
    expect(getErrorMessage(new AppError("unexpected", ""))).toBe("Algo deu errado. Tente novamente em instantes.");
    expect(getErrorMessage(new AppError("unexpected", "Falha"))).toBe("Falha");
  });

  it("formatCurrencyBRL e formatFileSize formatam corretamente", () => {
    expect(formatCurrencyBRL(12.5)).toContain("12,50");
    expect(formatFileSize(500)).toBe("500 B");
    expect(formatFileSize(2048)).toBe("2 KB");
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe("1,5 MB");
  });

  it("cn combina classes", () => {
    expect(cn("a", false && "b", "c")).toBe("a c");
  });
});
