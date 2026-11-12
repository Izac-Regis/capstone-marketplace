import { describe, expect, it } from "vitest";
import { updatePasswordSchema, updateProfileSchema } from "@/presentation/validation/profile";

describe("AccountHub integration contract", () => {
  it("valida o fluxo de atualização de nome de usuário com sucesso", () => {
    const validData = { name: "Izac Regis Atualizado" };
    const parsed = updateProfileSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Izac Regis Atualizado");
    }
  });

  it("impede alteração de senha se a confirmação estiver incorreta", () => {
    const invalidData = {
      password: "novaSenhaForte123",
      confirmPassword: "outraSenhaIncorreta",
    };
    const parsed = updatePasswordSchema.safeParse(invalidData);
    expect(parsed.success).toBe(false);
  });
});

