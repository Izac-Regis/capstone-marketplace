import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "O nome deve ter entre 2 e 120 caracteres.")
    .max(120, "O nome deve ter entre 2 e 120 caracteres."),
  email: z.email("Informe um e-mail válido."),
  password: z
    .string()
    .min(6, "A senha deve ter no mínimo 6 caracteres.")
    .max(100, "A senha deve ter no máximo 100 caracteres."),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
