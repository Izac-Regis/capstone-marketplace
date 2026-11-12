import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import {
  updatePasswordSchema,
  type UpdatePasswordFormValues,
} from "@/presentation/validation/profile";

export interface EditPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: UpdatePasswordFormValues) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
}

export function EditPasswordModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  errorMessage,
}: EditPasswordModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ password: "", confirmPassword: "" });
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-password-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="edit-password-title" className="text-lg font-bold text-slate-900">
              Segurança da conta
            </h2>
            <p className="text-xs text-slate-500">
              Altere a sua senha de acesso.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Fechar"
          >
            <svg
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <Input
            id="new-password"
            type="password"
            label="Nova senha"
            placeholder="Mínimo de 6 caracteres"
            error={errors.password?.message}
            {...register("password")}
          />

          <Input
            id="confirm-password"
            type="password"
            label="Confirmar nova senha"
            placeholder="Digite a senha novamente"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            Dica: use uma senha forte combinando letras maiúsculas, minúsculas, números e símbolos.
          </div>

          {errorMessage ? (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={isLoading}
            >
              Atualizar senha
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

