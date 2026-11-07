import { describe, expect, it } from "vitest";
import { loginSchema, registerFormSchema, registerSchema } from "./auth";

describe("loginSchema", () => {
  it("aceita e-mail e senha válidos", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "secret1",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita e-mail com formato inválido", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "secret1",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["email"],
      message: "Informe um e-mail válido.",
    });
  });

  it("rejeita senha vazia", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["password"],
      message: "Informe a senha.",
    });
  });
});

describe("registerSchema", () => {
  it("aceita os dados mínimos de cadastro", () => {
    const result = registerSchema.safeParse({
      name: "Gabriel",
      email: "user@example.com",
      password: "secret1",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita nome fora do intervalo de 2 a 120 caracteres", () => {
    const tooShort = registerSchema.safeParse({
      name: "G",
      email: "user@example.com",
      password: "secret1",
    });
    const tooLong = registerSchema.safeParse({
      name: "a".repeat(121),
      email: "user@example.com",
      password: "secret1",
    });

    expect(tooShort.success).toBe(false);
    expect(tooShort.error?.issues[0]).toMatchObject({
      path: ["name"],
      message: "O nome deve ter entre 2 e 120 caracteres.",
    });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues[0]).toMatchObject({ path: ["name"] });
  });

  it("rejeita senha fora do intervalo de 6 a 100 caracteres", () => {
    const tooShort = registerSchema.safeParse({
      name: "Gabriel",
      email: "user@example.com",
      password: "12345",
    });
    const tooLong = registerSchema.safeParse({
      name: "Gabriel",
      email: "user@example.com",
      password: "a".repeat(101),
    });

    expect(tooShort.success).toBe(false);
    expect(tooShort.error?.issues[0]).toMatchObject({
      path: ["password"],
      message: "A senha deve ter no mínimo 6 caracteres.",
    });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues[0]).toMatchObject({ path: ["password"] });
  });

  it("rejeita e-mail com formato inválido", () => {
    const result = registerSchema.safeParse({
      name: "Gabriel",
      email: "not-an-email",
      password: "secret1",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ path: ["email"] });
  });
});

describe("registerFormSchema", () => {
  const values = {
    name: "Gabriel",
    email: "user@example.com",
    password: "secret1",
  };

  it("aceita quando a confirmação coincide com a senha", () => {
    const result = registerFormSchema.safeParse({
      ...values,
      confirmPassword: "secret1",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita confirmação de senha vazia", () => {
    const result = registerFormSchema.safeParse({ ...values, confirmPassword: "" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["confirmPassword"],
      message: "Confirme a sua senha.",
    });
  });

  it("rejeita quando as senhas não coincidem", () => {
    const result = registerFormSchema.safeParse({
      ...values,
      confirmPassword: "different",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["confirmPassword"],
      message: "As senhas não coincidem.",
    });
  });
});
