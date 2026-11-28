import { z } from "zod";

export const sellerApplicationSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(2, "O nome da loja deve ter entre 2 e 120 caracteres.")
    .max(120, "O nome da loja deve ter entre 2 e 120 caracteres."),
  description: z
    .string()
    .max(1000, "A descrição deve ter no máximo 1000 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type SellerApplicationFormValues = z.infer<typeof sellerApplicationSchema>;
