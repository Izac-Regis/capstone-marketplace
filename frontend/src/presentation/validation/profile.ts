import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter entre 2 e 120 caracteres.")
    .max(120, "O nome deve ter entre 2 e 120 caracteres."),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

export const PROFILE_PHOTO_MAX_SIZE_BYTES = 5 * 1024 * 1024;

const PROFILE_PHOTO_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export function validateProfilePhoto(file: File): string | null {
  if (!file || file.size <= 0) {
    return "Arquivo de imagem vazio ou inválido.";
  }
  if (file.size > PROFILE_PHOTO_MAX_SIZE_BYTES) {
    return "A foto de perfil deve ter no máximo 5 MB.";
  }
  if (!PROFILE_PHOTO_TYPES.has(file.type.toLowerCase())) {
    return "Use uma imagem JPEG, PNG ou WebP.";
  }
  return null;
}

export const updatePasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, "A senha deve ter no mínimo 6 caracteres.")
      .max(100, "A senha deve ter no máximo 100 caracteres."),
    confirmPassword: z.string().min(1, "Confirme a sua nova senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>;

