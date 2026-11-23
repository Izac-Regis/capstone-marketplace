import { describe, expect, it } from "vitest";
import {
  PROFILE_PHOTO_MAX_SIZE_BYTES,
  updatePasswordSchema,
  updateProfileSchema,
  validateProfilePhoto,
} from "@/presentation/validation/profile";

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

  it("aceita JPEG, PNG e WebP como foto de perfil", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      const file = new File(["img"], "avatar.png", { type });
      expect(validateProfilePhoto(file)).toBeNull();
    }
  });

  it("rejeita foto de perfil com formato inválido ou maior que 5 MB", () => {
    const invalidType = new File(["img"], "avatar.gif", { type: "image/gif" });
    expect(validateProfilePhoto(invalidType)).toBe("Use uma imagem JPEG, PNG ou WebP.");

    const tooLarge = new File([new Uint8Array(PROFILE_PHOTO_MAX_SIZE_BYTES + 1)], "avatar.png", {
      type: "image/png",
    });
    expect(validateProfilePhoto(tooLarge)).toBe("A foto de perfil deve ter no máximo 5 MB.");
  });
});

