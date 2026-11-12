import { describe, expect, it } from "vitest";
import { updatePasswordSchema, updateProfileSchema } from "./profile";

describe("updateProfileSchema", () => {
  it("aceita nome válido", () => {
    const result = updateProfileSchema.safeParse({ name: "Izac Regis" });
    expect(result.success).toBe(true);
  });

  it("rejeita nome curto", () => {
    const result = updateProfileSchema.safeParse({ name: "A" });
    expect(result.success).toBe(false);
  });

  it("rejeita nome com mais de 120 caracteres", () => {
    const result = updateProfileSchema.safeParse({ name: "A".repeat(121) });
    expect(result.success).toBe(false);
  });
});

describe("updatePasswordSchema", () => {
  it("aceita senha válida com confirmação idêntica", () => {
    const result = updatePasswordSchema.safeParse({
      password: "novasenha123",
      confirmPassword: "novasenha123",
    });
    expect(result.success).toBe(true);
  });

  it("rejeita senha menor que 6 caracteres", () => {
    const result = updatePasswordSchema.safeParse({
      password: "123",
      confirmPassword: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita quando confirmação não confere", () => {
    const result = updatePasswordSchema.safeParse({
      password: "novasenha123",
      confirmPassword: "outrasenha456",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("As senhas não coincidem.");
    }
  });
});

